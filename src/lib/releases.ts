import type { Text } from '$lib/data';
import { m } from '$lib/paraglide/messages';
import feed from '../content/releases.json';

export type PlatformId = 'macos' | 'windows' | 'linux' | 'android';

/** 一个平台的静态信息；status 与主仓库 README「平台」一节一致 */
export type Platform = {
	id: PlatformId;
	name: string;
	/** 系统接入的输入法框架 */
	api: string;
	/** 最低系统要求 */
	requirement: Text;
};

export const platforms: Platform[] = [
	{
		id: 'macos',
		name: 'macOS',
		api: 'Input Method Kit (IMK)',
		requirement: m.platform_req_macos
	},
	{
		id: 'windows',
		name: 'Windows',
		api: 'Text Services Framework (TSF)',
		requirement: m.platform_req_windows
	},
	{
		id: 'linux',
		name: 'Linux',
		api: 'Fcitx5',
		requirement: m.platform_req_linux
	},
	{
		id: 'android',
		name: 'Android',
		api: 'InputMethodService',
		requirement: m.platform_req_android
	}
];

/** 发布渠道，与主仓库 CHANGELOG.md 标题里的写法一致 */
export type Channel = 'alpha' | 'beta' | 'rc' | 'stable';

const CHANNEL_LABELS: Record<Channel, Text> = {
	alpha: m.channel_alpha,
	beta: m.channel_beta,
	rc: m.channel_rc,
	stable: m.channel_stable
};

/** CPU 架构，从安装包文件名里认（`-arm64.pkg` / `-x86_64.pkg`） */
export type Arch = 'arm64' | 'x86_64';

/** GitHub 下载不方便时的网盘地址（主仓库 CHANGELOG 那一节的「网盘：」行） */
export type Mirror = {
	name: string;
	url: string;
};

/** 一个可下载的安装包 */
export type Asset = {
	platform: PlatformId;
	/** 芯片 / 架构说明，例如 Apple Silicon */
	arch: string;
	/** 架构标识，文件名里认不出时为 null */
	cpu: Arch | null;
	/** 文件名，也是按钮上的字 */
	file: string;
	url: string;
	/** 字节数 */
	size: number;
	/** 文件的 SHA-256，给用户核对下载是否完整、是否被改过 */
	sha256: string;
};

export type Release = {
	version: string;
	/** 发布日期，ISO 格式 */
	date: string;
	channel: Channel;
	/** 更新日志，一条一句 */
	notes: string[];
	mirrors: Mirror[];
	/** 打包时的提交哈希（40 位） */
	commit: string;
	/** 打包时间，ISO 格式，UTC */
	builtAt: string;
	assets: Asset[];
	/** GitHub Release 的标签（0.1.4 起三个平台共用 v0.1.4；更早的是 macos-v0.1.3 / windows-v0.1.3），从安装包地址里认 */
	tag: string;
	/** GitHub Release 页面，看原文说明、校验和与构建信息 */
	pageUrl: string;
	/** GitLab 上同名的发行版页面（0.4.0 起在 GitLab 同步发版） */
	gitlabPageUrl: string;
	/** Gitee 上同名的发行版页面（只放安装包，不带更新日志） */
	giteePageUrl: string;
	/** 这条构建的平台：共用一个 GitHub Release 的多个平台在这里拆成各自一条，下游按平台取用不用区分新旧发布方式 */
	platform: PlatformId | null;
	/** 本地开发时从主仓库 CHANGELOG.md 合进来的未发布版本：没有安装包、日期为空，线上不会有 */
	preview: boolean;
};

/**
 * 同一个版本号在「全部」列表里合成一条：各平台版本号独立，但同号时更新日志共用（CHANGELOG 按版本号索引），
 * 所以合并不会张冠李戴；每个平台的构建各自带提交号、构建时间与 GitHub Release 链接。
 */
export type ReleaseGroup = {
	version: string;
	date: string;
	channel: Channel;
	notes: string[];
	mirrors: Mirror[];
	/** 按平台顺序（macOS、Windows、Linux） */
	builds: Release[];
	/** 整组都是本地预览（见 Release.preview） */
	preview: boolean;
};

/** Gitee / GitLab 上的镜像仓库，与 GitHub 同名；0.4.0 起 GitLab 同名标签下也有一份安装包 */
const GITEE_REPO = `https://gitee.com/${feed.repository}`;
const GITLAB_REPO = `https://gitlab.com/${feed.repository}`;
const GITLAB_MIN_VERSION = '0.4.0';

/**
 * 数据来自主仓库发版时生成的 releases.json（`scripts/sync-releases.mjs` 在构建前拉到 src/content/），
 * 版本从新到旧；页面上的「当前版本」取最新的正式版。发新版本不用改这里。
 */
export const releases: Release[] = feed.releases
	.flatMap((release): Release[] => {
		const preview = (release as { preview?: boolean }).preview === true;
		const rawTag = preview ? '' : (tagOfAssetUrl(release.assets[0]?.url) ?? `v${release.version}`);
		const onGitlab = !preview && compareVersions(release.version, GITLAB_MIN_VERSION) >= 0;
		const assets: Asset[] = release.assets.flatMap((asset) =>
			isPlatformId(asset.platform)
				? [
						{
							platform: asset.platform,
							arch: asset.arch,
							cpu: archOfFile(asset.file),
							file: asset.file,
							url: asset.url,
							size: asset.size,
							sha256: asset.sha256
						}
					]
				: []
		);
		const tag = rawTag;
		const mirrors = (release as { mirrors?: Mirror[] }).mirrors ?? [];
		const base = {
			version: release.version,
			date: release.date,
			channel: asChannel(release.channel),
			notes: release.notes,
			mirrors,
			commit: release.commit,
			builtAt: release.built_at,
			tag,
			pageUrl: preview ? '' : `https://github.com/${feed.repository}/releases/tag/${tag}`,
			gitlabPageUrl: onGitlab ? `${GITLAB_REPO}/-/releases/${encodeURIComponent(tag)}` : '',
			giteePageUrl: preview ? '' : `${GITEE_REPO}/releases/tag/${tag}`,
			preview
		};
		const present = platforms
			.map((p) => p.id)
			.filter((id) => assets.some((a) => a.platform === id));
		if (present.length === 0) return [{ ...base, assets, platform: null }];
		return present.map((id) => ({
			...base,
			assets: assets.filter((a) => a.platform === id),
			platform: id
		}));
	})
	// 本地预览的未发布版本排最前，其余从新到旧按发布日期排，同一天的按版本号高的在前
	.sort(
		(a, b) =>
			Number(b.preview) - Number(a.preview) ||
			b.date.localeCompare(a.date) ||
			compareVersions(b.version, a.version)
	);

/** 最新的正式版（按日期），只作没有平台信息时的退路；按平台取用 latestFor。测试版与本地预览的不算 */
export const latest =
	releases.find((r) => !r.preview && r.channel === 'stable') ??
	releases.find((r) => !r.preview) ??
	releases[0];

/** 比最新正式版还新的测试版，下载页据此给一行试用入口；没有就为 null */
export const newerBeta: Release | null =
	releases.find(
		(r) => !r.preview && r.channel === 'beta' && compareVersions(r.version, latest.version) > 0
	) ?? null;

/** 同版本号合并后的列表，从新到旧 */
export const releaseGroups: ReleaseGroup[] = (() => {
	const groups = new Map<string, ReleaseGroup>();
	for (const release of releases) {
		const group = groups.get(release.version);
		if (group) {
			group.builds.push(release);
			if (release.date > group.date) group.date = release.date;
		} else {
			groups.set(release.version, {
				version: release.version,
				date: release.date,
				channel: release.channel,
				notes: release.notes,
				mirrors: release.mirrors,
				builds: [release],
				preview: release.preview
			});
		}
	}
	const order = platforms.map((p) => p.id);
	return [...groups.values()]
		.map((group) => ({
			...group,
			builds: [...group.builds].sort(
				(a, b) => order.indexOf(a.platform ?? 'linux') - order.indexOf(b.platform ?? 'linux')
			)
		}))
		.sort(
			(a, b) =>
				Number(b.preview) - Number(a.preview) ||
				b.date.localeCompare(a.date) ||
				compareVersions(b.version, a.version)
		);
})();

/**
 * 本地预览的版本还没有构建，按平台筛选时靠更新日志本身判断它属于谁：
 * 条目全带「Windows：」/「macOS：」/「Linux：」/「Android：」前缀就只属于那些平台，有一条不带前缀就是各端共用。
 */
export function previewPlatforms(notes: string[]): PlatformId[] {
	const found = new Set<PlatformId>();
	for (const note of splitContributors(notes).notes) {
		if (/^Windows[：:]/.test(note)) found.add('windows');
		else if (/^macOS[：:]/.test(note)) found.add('macos');
		else if (/^Linux[：:]/.test(note)) found.add('linux');
		// 0.3.4 及更早的日志里有写成「安卓：」的
		else if (/^(?:安卓|Android)[：:]/.test(note)) found.add('android');
		else if (!/^\*\*已知问题/.test(note)) return ['macos', 'windows', 'linux', 'android'];
	}
	return found.size > 0 ? [...found] : ['macos', 'windows', 'linux', 'android'];
}

/** 更新日志「本版社区贡献」行里的一个人：GitHub 用户名与贡献内容 */
export type Contributor = {
	login: string;
	note: string;
};

const CONTRIBUTORS_PREFIX = /^本版社区贡献[：:]\s*/;

/**
 * 把「本版社区贡献：@a（…）、@b（…）」这一行从更新日志里摘出来单独渲染成头像；其余条目原样返回。
 * 用户名后面的括号是贡献内容，没有括号也认。
 */
export function splitContributors(notes: string[]): {
	notes: string[];
	contributors: Contributor[];
} {
	const contributors: Contributor[] = [];
	const rest: string[] = [];
	for (const note of notes) {
		if (!CONTRIBUTORS_PREFIX.test(note)) {
			rest.push(note);
			continue;
		}
		const body = note.replace(CONTRIBUTORS_PREFIX, '');
		for (const m of body.matchAll(
			/@([A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)(?:（([^）]*)）)?/g
		)) {
			contributors.push({ login: m[1], note: m[2]?.trim() ?? '' });
		}
	}
	return { notes: rest, contributors };
}

/**
 * 更新日志里的 `#123` 与 `@name` 变成指向 GitHub 的 Markdown 链接，再交给 renderInline 渲染。
 * issue 与 PR 用同一个 /issues/ 地址，GitHub 会把 PR 号转到 /pull/。
 */
export function linkRefs(note: string): string {
	return note
		.replace(
			/(^|[^\w&#])#(\d+)\b/g,
			(_, before: string, n: string) =>
				`${before}[#${n}](https://github.com/${feed.repository}/issues/${n})`
		)
		.replace(
			/(^|[^\w`@])@([A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)\b/g,
			(_, before: string, name: string) => `${before}[@${name}](https://github.com/${name})`
		);
}

/** 只有发过版本的平台才出现在列表的标签页里 */
export const releasedPlatforms: Platform[] = platforms.filter((p) =>
	releases.some((r) => r.platform === p.id)
);

/**
 * 下载页详细介绍的那一版：最近一次各平台一起发的正式版。之后只给个别平台发的补丁版不算，
 * 免得页面主体只剩一两行；它们见 patchGroups。
 */
export const featuredGroup: ReleaseGroup =
	releaseGroups.find(
		(g) =>
			!g.preview &&
			g.channel === 'stable' &&
			releasedPlatforms.every((p) => g.builds.some((b) => b.platform === p.id))
	) ??
	releaseGroups.find((g) => !g.preview) ??
	releaseGroups[0];

/** 比 featuredGroup 新、已发布的正式补丁版，从新到旧，下载页放在主体上方；测试版只在「往期版本」页列 */
export const patchGroups: ReleaseGroup[] = releaseGroups
	.slice(0, releaseGroups.indexOf(featuredGroup))
	.filter((g) => !g.preview && g.channel === 'stable');

/** 「往期版本」页列的：比 featuredGroup 旧的、测试版，外加本地开发时的未发布预览（排最前） */
export const pastGroups: ReleaseGroup[] = releaseGroups.filter(
	(g) =>
		g.preview ||
		g.channel !== 'stable' ||
		releaseGroups.indexOf(g) > releaseGroups.indexOf(featuredGroup)
);

/**
 * 某个平台最新的一版：各平台版本号独立（macOS 0.1.1 与 Windows 0.1.0-alpha.1 各自发布），
 * 下载页主按钮按访问者的平台取有该平台安装包的最新版本，而不是全局最新。没有就为 null。
 * 有正式版就取最新的正式版（测试渠道的版本只出现在「全部版本」里），一个正式版都没有才取最新一版。
 */
export function latestFor(platform: PlatformId): Release | null {
	const forPlatform = releases.filter((r) => r.assets.some((a) => a.platform === platform));
	return forPlatform.find((r) => r.channel === 'stable') ?? forPlatform[0] ?? null;
}

/** 首次打开没有正式签名时的放行方法，按平台 */
export const unsignedHints: Record<PlatformId, Text> = {
	macos: m.unsigned_macos,
	windows: m.unsigned_windows,
	linux: m.unsigned_linux,
	android: m.unsigned_android
};

export function channelLabel(channel: Channel): string {
	return CHANNEL_LABELS[channel]();
}

/** 提交哈希前 7 位 */
export function shortCommit(commit: string): string {
	return commit.slice(0, 7);
}

/** 字节数显示成 MB，保留一位小数 */
export function formatSize(bytes: number): string {
	return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** ISO 时间显示成 `2026-09-07 08:38 UTC` */
export function formatBuiltAt(iso: string): string {
	return iso ? `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC` : '';
}

/** 安装包地址形如 GitHub `…/releases/download/<tag>/<file>` 或 GitLab `…/-/releases/<tag>/downloads/<file>`，标签就在中间那段 */
function tagOfAssetUrl(url: string | undefined): string | null {
	const match = url?.match(/\/releases\/(?:download\/([^/]+)\/|([^/]+)\/downloads\/)/);
	const raw = match?.[1] ?? match?.[2];
	return raw ? decodeURIComponent(raw) : null;
}

/** 语义化版本比较：主次修订按数字，带预发布后缀的排在同号正式版之前 */
export function compareVersions(a: string, b: string): number {
	const [ca, pa] = a.split('-', 2);
	const [cb, pb] = b.split('-', 2);
	const na = ca.split('.').map(Number);
	const nb = cb.split('.').map(Number);
	for (let i = 0; i < Math.max(na.length, nb.length); i++) {
		const d = (na[i] ?? 0) - (nb[i] ?? 0);
		if (d !== 0) return d;
	}
	if (!pa && pb) return 1;
	if (pa && !pb) return -1;
	// 后缀里的序号按数值比（beta.2 < beta.10）
	return (pa ?? '').localeCompare(pb ?? '', 'en', { numeric: true });
}

function archOfFile(file: string): Arch | null {
	if (/[-_.]arm64\b/.test(file)) return 'arm64';
	if (/[-_.]x86_64\b/.test(file)) return 'x86_64';
	return null;
}

function isPlatformId(value: string): value is PlatformId {
	return value === 'macos' || value === 'windows' || value === 'linux' || value === 'android';
}

function asChannel(value: string): Channel {
	return value in CHANNEL_LABELS ? (value as Channel) : 'beta';
}

/** 从浏览器 UA 猜访问者的系统；服务端渲染时没有 navigator，返回 null */
export function detectPlatform(): PlatformId | null {
	if (typeof navigator === 'undefined') return null;
	const hint = (
		(navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
		navigator.userAgent
	).toLowerCase();
	// Android 的 UA 里也有 Linux，先认它
	if (hint.includes('android')) return 'android';
	if (hint.includes('mac')) return 'macos';
	if (hint.includes('win')) return 'windows';
	if (hint.includes('linux') || hint.includes('x11')) return 'linux';
	return null;
}

/**
 * 猜访问者的 CPU 架构。UA 里没有这个信息（Safari 在 Apple Silicon 上报的也是 Intel），所以：
 * - Chromium 系问 Client Hints 的 architecture；
 * - 其他浏览器看 WebGL 报的显卡名，Apple M 系列 / Apple GPU 是 Apple Silicon，Intel / AMD 是 Intel 机器。
 * 都拿不到返回 null，页面按 Apple Silicon 给（2020 年后的 Mac 都是），旁边留 Intel 版的链接。
 */
export async function detectArch(): Promise<Arch | null> {
	if (typeof navigator === 'undefined') return null;
	const hints = (
		navigator as Navigator & {
			userAgentData?: {
				getHighEntropyValues?: (k: string[]) => Promise<{ architecture?: string }>;
			};
		}
	).userAgentData;
	if (hints?.getHighEntropyValues) {
		try {
			const { architecture } = await hints.getHighEntropyValues(['architecture']);
			if (architecture === 'arm') return 'arm64';
			if (architecture === 'x86') return 'x86_64';
		} catch {
			// 浏览器不给就走下面
		}
	}
	try {
		const gl = document.createElement('canvas').getContext('webgl');
		if (!gl) return null;
		const info = gl.getExtension('WEBGL_debug_renderer_info');
		const renderer: unknown = info
			? gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
			: gl.getParameter(gl.RENDERER);
		if (typeof renderer !== 'string') return null;
		if (/apple (m\d|gpu)/i.test(renderer)) return 'arm64';
		if (/intel|amd|radeon|nvidia/i.test(renderer)) return 'x86_64';
	} catch {
		// WebGL 被禁用等情况
	}
	return null;
}

/**
 * 一条更新日志渲染成 HTML：先把 `#123` / `@name` 变成链接再走 Markdown，
 * 再给这些 GitHub 链接补上站内链接的样式与新标签页打开——它们来自我们自己写的 CHANGELOG，不是用户输入。
 */
export function renderNote(note: string, renderInline: (markdown: string) => string): string {
	return renderInline(linkRefs(note)).replace(
		/<a href="(https:\/\/github\.com\/[^"]+)">/g,
		'<a href="$1" class="font-medium text-teal hover:underline" target="_blank" rel="noopener">'
	);
}

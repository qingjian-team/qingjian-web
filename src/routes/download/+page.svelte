<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import ArrowSquareOutIcon from 'phosphor-svelte/lib/ArrowSquareOutIcon';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import DownloadSimpleIcon from 'phosphor-svelte/lib/DownloadSimpleIcon';
	import Button from '$lib/components/Button.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import PlatformCard from '$lib/components/download/PlatformCard.svelte';
	import ReleaseHighlights from '$lib/components/download/ReleaseHighlights.svelte';
	import ReleaseNotes from '$lib/components/download/ReleaseNotes.svelte';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';
	import {
		channelLabel,
		detectArch,
		detectPlatform,
		featuredGroup,
		formatSize,
		latest,
		latestFor,
		newerBeta,
		patchGroups,
		platforms,
		unsignedHints,
		type Arch,
		type Platform,
		type ReleaseGroup,
		type PlatformId
	} from '$lib/releases';

	/**
	 * 访问者的系统与 CPU，挂载后再猜；服务端与猜不出时按 macOS + Apple Silicon 展示。
	 * 放在 onMount 而不是 $derived 里，让服务端渲染与首次客户端渲染一致，不出水合差异。
	 */
	let detected = $state<PlatformId | null>(null);
	let arch = $state<Arch | null>(null);
	onMount(() => {
		detected = detectPlatform();
		void detectArch().then((found) => (arch = found));
	});

	const heroPlatform = $derived(platforms.find((p) => p.id === detected) ?? platforms[0]);
	/** 这个平台最新的那版（各平台版本号独立）；还没发过就退回全局最新、不给按钮 */
	const platformRelease = $derived(latestFor(heroPlatform.id));
	const heroRelease = $derived(platformRelease ?? latest);
	/** 主按钮只给一个包：与猜到的架构一致的，猜不出按 Apple Silicon；其余的作小字链接 */
	const heroAssets = $derived(
		platformRelease?.assets.filter((a) => a.platform === heroPlatform.id) ?? []
	);
	const heroAsset = $derived(
		heroAssets.find((a) => a.cpu === (arch ?? 'arm64')) ?? heroAssets[0] ?? null
	);
	const otherAssets = $derived(heroAssets.filter((a) => a !== heroAsset));
	/** Linux 最新一版有 AppImage 时，系统要求与安装提示按 AppImage 写；只有 tar.gz 的旧版本照旧 */
	const linuxAppImage = $derived(
		latestFor('linux')?.assets.some((a) => a.file.endsWith('.AppImage')) ?? false
	);
	const requirementOf = (platform: Platform) =>
		platform.id === 'linux' && linuxAppImage
			? m.platform_req_linux_appimage()
			: platform.requirement();
	const heroHint = $derived(
		heroAsset?.file.endsWith('.AppImage')
			? m.unsigned_linux_appimage()
			: unsignedHints[heroPlatform.id]()
	);

	/** 主体那一版的 GitHub / Gitee 发行版页面：0.1.4 起各平台共用一个 Release，取哪个构建都一样 */
	const featuredBuild = featuredGroup.builds[0];
	function patchPlatforms(group: ReleaseGroup) {
		return group.builds
			.map((build) => platforms.find((p) => p.id === build.platform)?.name ?? '')
			.join(' / ');
	}

	/** 首页与各节标题共用的样子 */
	const kicker = 'text-[17px] font-semibold text-teal';
	const heading = 'mt-2 text-[34px] leading-[1.15] font-bold tracking-[-.01em] desk:text-[52px]';
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀；其余是外部链接与安装包地址 -->

<Seo title={m.dl_seo_title()} description={m.dl_seo_desc_open({ version: latest.version })} />

<section class="px-5 pt-16 pb-20 text-center desk:pt-24 desk:pb-28">
	<img src="/assets/logo.svg" alt="" class="mx-auto size-[88px] rounded-[20px]" />
	<h1
		class="mt-8 text-[44px] leading-[1.08] font-bold tracking-[-.02em] desk:text-[72px] desk:leading-[1.05]"
	>
		{m.dl_title_open()}
	</h1>
	<p
		class="mx-auto mt-5 max-w-[40em] text-[17px] leading-[1.7] text-balance text-muted desk:text-[19px]"
	>
		{m.dl_desc_open()}
	</p>

	{#if heroAsset}
		<div class="mt-9 flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
			<Button href={heroAsset.url} download>
				{m.dl_button({ platform: heroPlatform.name, arch: heroAsset.arch })}
				<DownloadSimpleIcon size={18} />
			</Button>
			<!-- GitHub 下载慢时的网盘，同一版本各平台共用一个地址 -->
			{#each heroRelease.mirrors as mirror (mirror.url)}
				<Button href={mirror.url} variant="outline" target="_blank" rel="noopener">
					{m.dl_mirror({ name: mirror.name })}
					<ArrowSquareOutIcon size={16} />
				</Button>
			{/each}
		</div>
		<p class="mt-4 text-[14px] text-muted">
			{heroRelease.version} · {channelLabel(heroRelease.channel)} · {m.dl_hero_meta({
				requirement: requirementOf(heroPlatform),
				size: formatSize(heroAsset.size)
			})}
		</p>
		<p class="mx-auto mt-1 max-w-[46em] text-[13px] leading-[1.7] text-balance text-muted">
			{#each otherAssets as other (other.file)}
				<!-- Mac 的另一个包是另一种芯片，Linux 的是另一种格式 -->
				{#if heroPlatform.id === 'linux'}
					{m.dl_other_format_before()}
					<a class="text-teal hover:underline" href={other.url} download
						>{m.dl_other_format_link({ arch: other.arch })}</a
					>{m.dl_other_arch_after()}
				{:else}
					{m.dl_other_arch_before({ arch: other.arch })}
					<a class="text-teal hover:underline" href={other.url} download
						>{m.dl_other_arch_link({ arch: other.arch })}</a
					>{m.dl_other_arch_after()}
				{/if}
			{/each}
			{heroHint}
		</p>
	{/if}

	<div class="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[15px]">
		<a
			class="inline-flex items-center gap-1 text-teal hover:underline"
			href={localized(resolve('/docs/[...path]', { path: 'getting-started/install' }))}
		>
			{m.dl_install_guide()}<CaretRightIcon size={14} />
		</a>
		<a class="inline-flex items-center gap-1 text-teal hover:underline" href="#platforms">
			{m.dl_other_platforms()}<CaretRightIcon size={14} />
		</a>
	</div>
</section>

<section id="platforms" class="scroll-mt-16 bg-band px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class={kicker}>{m.dl_platforms_title()}</p>
			<h2 class={heading}>{m.dl_platforms_heading()}</h2>
			<p class="mt-5 text-[17px] leading-[1.7] text-muted">{m.dl_platforms_desc()}</p>
		</header>
		<div class="mt-16 grid gap-4 desk:grid-cols-2 wide:grid-cols-4">
			{#each platforms as platform (platform.id)}
				<PlatformCard
					{platform}
					requirement={requirementOf(platform)}
					current={platform.id === detected}
				/>
			{/each}
		</div>
	</div>
</section>

<section class="px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		{#each patchGroups as patch (patch.version)}
			<!-- 主体之后只给个别平台发的补丁版，放在主体上方 -->
			<div class="mx-auto mb-20 max-w-[760px] rounded-[24px] bg-band p-8">
				<p class="text-[13px] font-semibold text-teal">{m.dl_patch()}</p>
				<h3 class="mt-1 text-[22px] font-semibold">
					{patch.version}
					<span class="ml-2 text-[15px] font-normal text-muted"
						>{patch.date} · {patchPlatforms(patch)}</span
					>
				</h3>
				<ReleaseNotes notes={patch.notes} class="mt-5" />
			</div>
		{/each}

		<header class="mx-auto mb-16 max-w-[44em] text-center">
			<p class={kicker}>{m.dl_whats_new()}</p>
			<h2 class={heading}>{featuredGroup.version}</h2>
			<p class="mt-4 text-[15px] text-muted">
				{m.dl_released_on({ date: featuredGroup.date })} · {channelLabel(featuredGroup.channel)}
			</p>
		</header>
		<ReleaseHighlights notes={featuredGroup.notes} />
		<div class="mt-16 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
			<a
				class="inline-flex items-center gap-1 text-teal hover:underline"
				href={featuredBuild?.pageUrl}
				target="_blank"
				rel="noopener"
			>
				{m.dl_view_on_github()}<ArrowSquareOutIcon size={14} />
			</a>
			{#if featuredBuild?.gitlabPageUrl}
				<a
					class="inline-flex items-center gap-1 text-muted hover:text-ink hover:underline"
					href={featuredBuild.gitlabPageUrl}
					target="_blank"
					rel="noopener"
				>
					{m.dl_view_on_gitlab()}<ArrowSquareOutIcon size={14} />
				</a>
			{/if}
			<a
				class="inline-flex items-center gap-1 text-muted hover:text-ink hover:underline"
				href={featuredBuild?.giteePageUrl}
				target="_blank"
				rel="noopener"
			>
				{m.dl_view_on_gitee()}<ArrowSquareOutIcon size={14} />
			</a>
		</div>
	</div>
</section>

<section class="bg-band px-5 py-20 text-center">
	<h2 class="text-[28px] font-bold desk:text-[34px]">{m.dl_releases_title()}</h2>
	<p class="mx-auto mt-3 max-w-[40em] text-[17px] leading-[1.7] text-balance text-muted">
		{m.dl_releases_desc()}
	</p>
	<a
		class="mt-5 inline-flex items-center gap-1 text-[17px] text-teal hover:underline"
		href={localized(resolve('/download/releases'))}
	>
		{m.dl_releases_link()}<CaretRightIcon size={15} />
	</a>
	{#if newerBeta}
		<p class="mt-4 text-[14px]">
			<a
				class="inline-flex items-center gap-1 text-muted hover:text-ink hover:underline"
				href={localized(resolve('/download/releases'))}
			>
				{m.dl_beta_link({ version: newerBeta.version })}<CaretRightIcon size={13} />
			</a>
		</p>
	{/if}
</section>

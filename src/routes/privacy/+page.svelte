<script lang="ts">
	import { resolve } from '$app/paths';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import CloudSlashIcon from 'phosphor-svelte/lib/CloudSlashIcon';
	import HardDrivesIcon from 'phosphor-svelte/lib/HardDrivesIcon';
	import UserCircleMinusIcon from 'phosphor-svelte/lib/UserCircleMinusIcon';
	import PlatformLogo from '$lib/components/PlatformLogo.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import type { Entry, Text } from '$lib/data';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';
	import type { PlatformId } from '$lib/releases';

	/** 内容与主仓库 docs/user/help/privacy.md 一致；那边改了，这里跟着改 */

	const heading = 'text-[34px] leading-[1.15] font-bold tracking-[-.01em] desk:text-[52px]';
	const lead = 'mt-5 text-[17px] leading-[1.7] text-muted';
	const code = 'rounded-[6px] bg-white px-1.5 py-0.5 text-[0.9em] break-all text-ink';
	const card = 'rounded-[22px] p-7 desk:p-9';
	const bullets = 'mt-4 flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-[1.7] text-muted';

	const principles: Entry[] = [
		{
			icon: UserCircleMinusIcon,
			title: m.privacy_principle_account_title,
			desc: m.privacy_principle_account_desc
		},
		{
			icon: HardDrivesIcon,
			title: m.privacy_principle_local_title,
			desc: m.privacy_principle_local_desc
		},
		{
			icon: CloudSlashIcon,
			title: m.privacy_principle_choice_title,
			desc: m.privacy_principle_choice_desc
		}
	];

	/** 联网的四种情况；off 为缺省关闭，标签用灰色，其余用暖色提醒 */
	const network: { title: Text; badge: Text; desc: Text; off: boolean }[] = [
		{
			title: m.privacy_net_update_title,
			badge: m.privacy_net_update_badge,
			desc: m.privacy_net_update_desc,
			off: false
		},
		{
			title: m.privacy_net_ai_title,
			badge: m.privacy_net_ai_badge,
			desc: m.privacy_net_ai_desc,
			off: true
		},
		{
			title: m.privacy_net_voice_title,
			badge: m.privacy_net_voice_badge,
			desc: m.privacy_net_voice_desc,
			off: false
		},
		{
			title: m.privacy_net_clip_title,
			badge: m.privacy_net_clip_badge,
			desc: m.privacy_net_clip_desc,
			off: true
		}
	];

	/** iPhone 键盘要的权限与数据去向；badge 灰色表示缺省不开 */
	const iphone: { title: Text; badge?: Text; desc: Text; off?: boolean }[] = [
		{
			title: m.privacy_ios_voice_title,
			badge: m.privacy_ios_voice_badge,
			desc: m.privacy_ios_voice_desc
		},
		{
			title: m.privacy_ios_access_title,
			badge: m.privacy_ios_access_badge,
			desc: m.privacy_ios_access_desc,
			off: true
		},
		{
			title: m.privacy_ios_clip_title,
			badge: m.privacy_ios_clip_badge,
			desc: m.privacy_ios_clip_desc
		},
		{
			title: m.privacy_ios_cloud_title,
			badge: m.privacy_ios_cloud_badge,
			desc: m.privacy_ios_cloud_desc,
			off: true
		},
		{
			title: m.privacy_ios_contacts_title,
			badge: m.privacy_ios_contacts_badge,
			desc: m.privacy_ios_contacts_desc,
			off: true
		},
		{ title: m.privacy_ios_data_title, desc: m.privacy_ios_data_desc }
	];

	const recorded = [
		m.privacy_local_settings,
		m.privacy_local_habits,
		m.privacy_local_vocab,
		m.privacy_local_stats,
		m.privacy_local_clipboard,
		m.privacy_local_logs,
		m.privacy_local_custom
	];

	const platformName: Record<PlatformId, string> = {
		macos: 'macOS',
		windows: 'Windows',
		linux: 'Linux',
		android: 'Android'
	};
	const platforms: PlatformId[] = ['macos', 'windows', 'linux', 'android'];

	const MAC_UNINSTALL =
		'/Library/Input\\ Methods/Qingjian.app/Contents/Resources/uninstall.sh --purge';

	const docs = (path: string) => localized(resolve('/docs/[...path]', { path }));
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀 -->

<Seo title={m.privacy_seo_title()} description={m.privacy_seo_desc()} />

{#snippet badge(text: string, off: boolean)}
	<span
		class="rounded-full px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap {off
			? 'bg-band text-muted'
			: 'bg-[#fff1dc] text-[#9a5200]'}">{text}</span
	>
{/snippet}

{#snippet more(text: string, href: string)}
	<a class="mt-4 inline-flex items-center gap-1 text-[15px] text-teal hover:underline" {href}
		>{text}<CaretRightIcon size={14} /></a
	>
{/snippet}

<section class="px-5 pt-16 pb-20 text-center desk:pt-24 desk:pb-24">
	<h1
		class="mx-auto max-w-[16em] text-[40px] leading-[1.1] font-bold tracking-[-.02em] text-balance desk:text-[64px]"
	>
		{m.privacy_title()}
	</h1>
	<p class="mx-auto mt-5 max-w-[36em] text-[17px] leading-[1.7] text-balance text-muted">
		{m.privacy_desc()}
	</p>
	<ul class="mx-auto mt-14 grid max-w-[1120px] gap-5 text-left desk:grid-cols-3">
		{#each principles as item (item.title)}
			<li class="{card} bg-band">
				<item.icon size={30} class="text-teal" />
				<h2 class="mt-4 text-[21px] leading-[1.35] font-semibold">{item.title()}</h2>
				<p class="mt-2 text-[15px] leading-[1.7] text-muted">{item.desc()}</p>
			</li>
		{/each}
	</ul>
</section>

<!-- 什么时候联网 -->
<section id="network" class="scroll-mt-16 bg-band px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<h2 class={heading}>{m.privacy_net_title()}</h2>
			<p class={lead}>{m.privacy_net_desc()}</p>
		</header>
		<div class="mt-16 grid gap-5 desk:grid-cols-2">
			{#each network as item (item.title)}
				<article class="{card} bg-white">
					<div class="flex flex-wrap items-center gap-2.5">
						<h3 class="text-[21px] leading-[1.35] font-semibold">{item.title()}</h3>
						{@render badge(item.badge(), item.off)}
					</div>
					<p class="mt-3 text-[15px] leading-[1.75] text-muted">{item.desc()}</p>
				</article>
			{/each}
		</div>
	</div>
</section>

<!-- 本机记了什么，数据在哪 -->
<section id="local" class="scroll-mt-16 px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<h2 class={heading}>{m.privacy_local_title()}</h2>
			<p class={lead}>{m.privacy_local_desc()}</p>
		</header>
		<div class="mt-16 grid gap-5 desk:grid-cols-2">
			<article class="{card} bg-band">
				<h3 class="text-[21px] leading-[1.35] font-semibold">{m.privacy_local_what()}</h3>
				<ul class="mt-5 flex list-disc flex-col gap-2.5 pl-5 text-[15px] leading-[1.7] text-muted">
					{#each recorded as item (item)}
						<li>{item()}</li>
					{/each}
				</ul>
			</article>
			<article class="{card} bg-band">
				<h3 class="text-[21px] leading-[1.35] font-semibold">{m.privacy_local_where()}</h3>
				<dl class="mt-5 flex flex-col gap-4 text-[15px] leading-[1.7]">
					{#each platforms as id (id)}
						<div>
							<dt class="flex items-center gap-2 font-medium">
								<PlatformLogo {id} size={15} />{platformName[id]}
							</dt>
							<dd class="mt-1 text-muted">
								{#if id === 'macos'}
									<code class={code}>~/Library/Application Support/Qingjian/</code>
								{:else if id === 'windows'}
									<code class={code}>%APPDATA%\Qingjian</code><br />
									{m.privacy_local_windows_extra()}
									<code class={code}>%LOCALAPPDATA%\Qingjian</code>
								{:else if id === 'linux'}
									<code class={code}>~/.local/share/qingjian</code><br />
									{m.privacy_local_linux_extra()} <code class={code}>~/.config/qingjian/</code>
								{:else}
									{m.privacy_local_android()}
								{/if}
							</dd>
						</div>
					{/each}
				</dl>
				{@render more(m.privacy_local_more(), docs('advanced/data-files'))}
			</article>
		</div>
	</div>
</section>

<!-- 不该记的不记 -->
<section id="protect" class="scroll-mt-16 bg-band px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<h2 class={heading}>{m.privacy_protect_title()}</h2>
			<p class={lead}>{m.privacy_protect_desc()}</p>
		</header>
		<div class="mt-16 grid gap-5 desk:grid-cols-2">
			<article class="{card} bg-white">
				<h3 class="text-[21px] leading-[1.35] font-semibold">
					{m.privacy_protect_private_title()}
				</h3>
				<p class="mt-3 text-[15px] leading-[1.75] text-muted">{m.privacy_protect_private_desc()}</p>
				<ul class={bullets}>
					<li>{m.privacy_protect_private_1()}</li>
					<li>{m.privacy_protect_private_2()}</li>
					<li>{m.privacy_protect_private_3()}</li>
				</ul>
				<p class="mt-4 text-[13px] leading-[1.7] text-muted">
					{m.privacy_protect_private_linux()}
				</p>
			</article>
			<article class="{card} bg-white">
				<div class="flex flex-wrap items-center gap-2.5">
					<h3 class="text-[21px] leading-[1.35] font-semibold">
						{m.privacy_protect_contacts_title()}
					</h3>
					{@render badge(m.privacy_protect_contacts_badge(), true)}
				</div>
				<p class="mt-3 text-[15px] leading-[1.75] text-muted">
					{m.privacy_protect_contacts_desc()}
				</p>
				<ul class={bullets}>
					<li>{m.privacy_protect_contacts_1()}</li>
					<li>{m.privacy_protect_contacts_2()}</li>
					<li>{m.privacy_protect_contacts_3()}</li>
				</ul>
			</article>
		</div>
	</div>
</section>

<!-- iPhone 版 -->
<section id="iphone" class="scroll-mt-16 px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<h2 class={heading}>{m.privacy_ios_title()}</h2>
			<p class={lead}>{m.privacy_ios_desc()}</p>
		</header>
		<div class="mt-16 grid gap-5 desk:grid-cols-2">
			{#each iphone as item (item.title)}
				<article class="{card} bg-band">
					<div class="flex flex-wrap items-center gap-2.5">
						<h3 class="text-[21px] leading-[1.35] font-semibold">{item.title()}</h3>
						{#if item.badge}
							<span
								class="rounded-full px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap {item.off
									? 'bg-white text-muted'
									: 'bg-[#fff1dc] text-[#9a5200]'}">{item.badge()}</span
							>
						{/if}
					</div>
					<p class="mt-3 text-[15px] leading-[1.75] text-muted">{item.desc()}</p>
				</article>
			{/each}
		</div>
		<p class="mx-auto mt-8 max-w-[56em] text-center text-[13px] leading-[1.7] text-muted">
			{m.privacy_ios_testflight()}
		</p>
	</div>
</section>

<!-- 日志 -->
<section id="logs" class="scroll-mt-16 bg-band px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<h2 class={heading}>{m.privacy_logs_title()}</h2>
			<p class={lead}>{m.privacy_logs_desc()}</p>
		</header>
		<div class="mt-16 grid gap-5 desk:grid-cols-2">
			<article class="{card} bg-white">
				<div class="flex flex-wrap items-center gap-2.5">
					<h3 class="text-[21px] leading-[1.35] font-semibold">{m.privacy_log_input_title()}</h3>
					<span
						class="rounded-full bg-[#fff1dc] px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap text-[#9a5200]"
						>{m.privacy_log_input_badge()}</span
					>
				</div>
				<p class="mt-3 text-[15px] leading-[1.75] text-muted">{m.privacy_log_input_desc()}</p>
				<ul class={bullets}>
					<li>{m.privacy_log_input_1()}</li>
					<li>{m.privacy_log_input_2()}</li>
					<li>{m.privacy_log_input_3()}</li>
				</ul>
			</article>
			<article class="{card} bg-white">
				<h3 class="text-[21px] leading-[1.35] font-semibold">{m.privacy_log_run_title()}</h3>
				<p class="mt-3 text-[15px] leading-[1.75] text-muted">{m.privacy_log_run_desc()}</p>
				<p class="mt-3 text-[15px] leading-[1.75] text-muted">{m.privacy_log_run_pack()}</p>
			</article>
		</div>
	</div>
</section>

<!-- 删除 -->
<section id="delete" class="scroll-mt-16 px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<h2 class={heading}>{m.privacy_delete_title()}</h2>
			<p class={lead}>{m.privacy_delete_desc()}</p>
		</header>
		<div class="mt-16 grid gap-5 desk:grid-cols-2">
			{#each platforms as id (id)}
				<article class="{card} min-w-0 bg-band">
					<h3 class="flex items-center gap-2.5 text-[21px] leading-[1.35] font-semibold">
						<PlatformLogo {id} size={20} />{platformName[id]}
					</h3>
					<p class="mt-3 text-[15px] leading-[1.75] text-muted">
						{#if id === 'macos'}
							{m.privacy_delete_macos()}
						{:else if id === 'windows'}
							{m.privacy_delete_windows()}
						{:else if id === 'android'}
							{m.privacy_delete_android()}
						{/if}
					</p>
					{#if id === 'macos'}
						<pre
							class="mt-4 overflow-x-auto rounded-[14px] bg-white px-4 py-3 text-[13px] leading-[1.6]"><code
								>{MAC_UNINSTALL}</code
							></pre>
					{:else if id === 'linux'}
						{@render more(m.privacy_delete_linux(), `${docs('platforms/linux')}#更新与卸载`)}
					{/if}
				</article>
			{/each}
		</div>
		<article class="{card} mt-5 bg-band">
			<h3 class="text-[21px] leading-[1.35] font-semibold">{m.privacy_delete_partial_title()}</h3>
			<ul class={bullets}>
				<li>{m.privacy_delete_partial_1()}</li>
				<li>{m.privacy_delete_partial_2()}</li>
				<li>{m.privacy_delete_partial_3()}</li>
			</ul>
		</article>
		<div class="mt-10 text-center">
			{@render more(m.privacy_docs(), docs('help/privacy'))}
		</div>
	</div>
</section>

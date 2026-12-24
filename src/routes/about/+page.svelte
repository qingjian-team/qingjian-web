<script lang="ts">
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import Seo from '$lib/components/Seo.svelte';
	import type { Text } from '$lib/data';
	import { m } from '$lib/paraglide/messages';
	import { communityMembers } from '$lib/contributors';

	const kicker = 'text-[17px] font-semibold text-teal';
	const heading = 'mt-2 text-[34px] leading-[1.15] font-bold tracking-[-.01em] desk:text-[52px]';
	const card = 'rounded-[22px] bg-white p-7 desk:p-9';

	const principles = [
		[m.about_core_title, m.about_core_desc],
		[m.about_fast_title, m.about_fast_desc],
		[m.about_safe_title, m.about_safe_desc]
	];

	/** 致谢的输入法与合作伙伴；水杉排第一 */
	const credits: { tag: Text; name: Text; desc: Text; links: { href: string; label: Text }[] }[] = [
		{
			tag: m.about_credit_shuishan_tag,
			name: m.about_credit_shuishan_name,
			desc: m.about_credit_shuishan_desc,
			links: [{ href: 'https://msime.app', label: m.about_credit_shuishan_link }]
		},
		{
			tag: m.about_credit_zhiyi_tag,
			name: m.about_credit_zhiyi_name,
			desc: m.about_credit_zhiyi_desc,
			links: [{ href: 'https://github.com/dd1000001000/zhiyi_ime', label: m.home_model_partner }]
		},
		{
			tag: m.about_credit_zhujian_tag,
			name: m.about_credit_zhujian_name,
			desc: m.about_credit_zhujian_desc,
			links: [
				{ href: 'https://gitee.com/HanPang2026/zhujian', label: m.about_credit_zhujian_repo },
				{
					href: 'https://github.com/qingjian-team/qingjian/pull/1082',
					label: m.about_credit_zhujian_link
				}
			]
		},
		{
			tag: m.about_credit_cloud_tag,
			name: m.about_credit_cloud_name,
			desc: m.about_credit_cloud_desc,
			links: [
				{
					href: 'https://github.com/WhiteCloud-OuO/CloudInputMethodEditor',
					label: m.about_credit_cloud_link
				}
			]
		}
	];

	/** 随包数据的来源与许可，与设置程序「关于」页的清单一致 */
	const dataSources = [
		[m.data_dict, m.data_dict_src],
		[m.data_lm, m.data_lm_src],
		[m.data_gloss, m.data_gloss_src],
		[m.data_emoji, m.data_emoji_src],
		[m.data_english, m.data_english_src],
		[m.data_levels, m.data_levels_src]
	];

	/** GitHub 按用户名直接给头像图；显示 44px，取 2 倍图 */
	const avatar = (login: string) => `https://github.com/${login}.png?size=88`;
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- 本页链接都是外部链接 -->

<Seo title={m.about_seo_title()} description={m.about_seo_desc()} />

<section class="px-5 pt-16 pb-20 text-center desk:pt-24 desk:pb-28">
	<img src="/assets/logo.svg" alt="" class="mx-auto size-[88px] rounded-[20px]" />
	<h1 class="mt-8 text-[40px] leading-[1.1] font-bold tracking-[-.02em] desk:text-[64px]">
		{m.about_title()}
	</h1>
	<p class="mx-auto mt-5 max-w-[40em] text-[17px] leading-[1.7] text-balance text-muted">
		{m.about_desc()}
	</p>
</section>

<section class="bg-band px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class={kicker}>{m.about_name_kicker()}</p>
			<h2 class={heading}>{m.about_name_title()}</h2>
			<p class="mt-5 text-[17px] leading-[1.7] text-muted">{m.about_name_p1()}</p>
			<p class="mt-3 text-[17px] leading-[1.7] text-muted">{m.about_name_p2()}</p>
		</header>
	</div>
</section>

<section class="px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class={kicker}>{m.about_how_kicker()}</p>
			<h2 class={heading}>{m.about_how_title()}</h2>
		</header>
		<div class="mt-16 grid gap-5 desk:grid-cols-3">
			{#each principles as [title, desc] (title)}
				<article class="rounded-[22px] bg-band p-7 desk:p-9">
					<h3 class="text-[21px] leading-[1.35] font-semibold">{title()}</h3>
					<p class="mt-3 text-[15px] leading-[1.75] text-muted">{desc()}</p>
				</article>
			{/each}
		</div>
	</div>
</section>

<section id="credits" class="scroll-mt-16 bg-band px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class={kicker}>{m.about_credits_kicker()}</p>
			<h2 class={heading}>{m.about_credits_title()}</h2>
			<p class="mt-5 text-[17px] leading-[1.7] text-muted">{m.about_credits_desc()}</p>
		</header>

		<div class="mt-16 grid gap-5 desk:grid-cols-2">
			{#each credits as credit (credit.name)}
				<article class={card}>
					<p class="text-[13px] font-semibold tracking-[.04em] text-teal">{credit.tag()}</p>
					<h3 class="mt-2 text-[26px] leading-[1.3] font-bold">{credit.name()}</h3>
					<p class="mt-3 text-[15px] leading-[1.75] text-muted">{credit.desc()}</p>
					<div class="mt-4 flex flex-wrap gap-x-5 gap-y-2">
						{#each credit.links as link (link.href)}
							<a
								class="inline-flex items-center gap-1 text-[15px] text-teal hover:underline"
								href={link.href}
								target="_blank"
								rel="noopener"
							>
								{link.label()}<CaretRightIcon size={14} />
							</a>
						{/each}
					</div>
				</article>
			{/each}
		</div>

		<article class="{card} mt-5">
			<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
				<h3 class="text-[21px] leading-[1.35] font-semibold">
					{m.about_credit_community_title({ count: communityMembers.length })}
				</h3>
				<a
					class="inline-flex items-center gap-1 text-[15px] text-teal hover:underline"
					href="https://github.com/qingjian-team/qingjian/graphs/contributors"
					target="_blank"
					rel="noopener"
				>
					{m.about_credit_community_all()}<CaretRightIcon size={14} />
				</a>
			</div>
			<p class="mt-2 text-[15px] leading-[1.75] text-muted">{m.about_credit_community_desc()}</p>
			<ul class="mt-6 flex flex-wrap gap-2.5">
				{#each communityMembers as { login, commits } (login)}
					<li>
						<a
							href="https://github.com/{login}"
							target="_blank"
							rel="noopener"
							title={commits
								? m.about_credit_community_hover({ login, count: commits })
								: `@${login}`}
							aria-label="@{login}"
							class="block rounded-full transition-transform hover:scale-110"
						>
							<img
								src={avatar(login)}
								alt="@{login}"
								width="44"
								height="44"
								loading="lazy"
								decoding="async"
								referrerpolicy="no-referrer"
								class="size-11 rounded-full bg-band"
							/>
						</a>
					</li>
				{/each}
			</ul>
		</article>

		<article class="{card} mt-5">
			<h3 class="text-[21px] leading-[1.35] font-semibold">{m.about_data_title()}</h3>
			<p class="mt-2 text-[15px] leading-[1.75] text-muted">{m.about_data_desc()}</p>
			<dl class="mt-6 grid gap-x-10 gap-y-4 desk:grid-cols-2">
				{#each dataSources as [name, source] (name)}
					<div>
						<dt class="text-[15px] font-medium">{name()}</dt>
						<dd class="mt-0.5 text-[14px] leading-[1.65] text-muted">{source()}</dd>
					</div>
				{/each}
			</dl>
		</article>
	</div>
</section>

<section class="px-5 py-24 desk:py-32">
	<div class="mx-auto max-w-[1120px]">
		<header class="mx-auto max-w-[44em] text-center text-balance">
			<p class={kicker}>{m.about_license_kicker()}</p>
			<h2 class={heading}>{m.about_license_title()}</h2>
			<p class="mt-5 text-[17px] leading-[1.7] text-muted">{m.about_license_p1()}</p>
			<p class="mt-3 text-[17px] leading-[1.7] text-muted">{m.about_license_p2()}</p>
			<a
				class="mt-4 inline-flex items-center gap-1 text-[17px] text-teal hover:underline"
				href="https://github.com/qingjian-team/qingjian"
				target="_blank"
				rel="noopener"
			>
				{m.about_license_source()}<CaretRightIcon size={15} />
			</a>
		</header>
	</div>
</section>

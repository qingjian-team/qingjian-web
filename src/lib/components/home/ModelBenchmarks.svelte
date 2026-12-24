<script lang="ts">
	import { resolve } from '$app/paths';
	import CaretRightIcon from 'phosphor-svelte/lib/CaretRightIcon';
	import { localized } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages';

	type Platform = 'mac' | 'win';
	type Scheme = 'full' | 'xiaohe';
	type Metric = 'top1' | 'top3';
	type TierId = 'base' | 'tongbian' | 'feather' | 'flash' | 'pumpkin';

	interface Tier {
		id: TierId;
		name: () => string;
		desc: () => string;
		badge?: () => string;
		downloadMb: number | null;
		fullTop1: number;
		fullTop3: number;
		xiaoheTop1: number;
		xiaoheTop3: number;
		macP50: number;
		macP95: number;
		macRamMb: number;
		winP50: number;
		winP95: number;
		winRamMb: number;
		color: string;
		radius: number;
	}

	const tiers: Tier[] = [
		{
			id: 'base',
			name: m.home_bench_tier_base,
			desc: m.home_bench_desc_base,
			badge: m.home_bench_badge_builtin,
			downloadMb: null,
			fullTop1: 58.0,
			fullTop3: 67.4,
			xiaoheTop1: 58.5,
			xiaoheTop3: 68.5,
			macP50: 0.69,
			macP95: 1.75,
			macRamMb: 0,
			winP50: 2.85,
			winP95: 7.55,
			winRamMb: 0,
			color: '#7c858c',
			radius: 7.5
		},
		{
			id: 'tongbian',
			name: m.home_bench_tier_tongbian,
			desc: m.home_bench_desc_tongbian,
			badge: m.home_bench_badge_p2c,
			downloadMb: 40,
			fullTop1: 64.4,
			fullTop3: 76.0,
			xiaoheTop1: 64.9,
			xiaoheTop3: 76.2,
			macP50: 7.17,
			macP95: 18.76,
			macRamMb: 88,
			winP50: 24.03,
			winP95: 62.01,
			winRamMb: 51,
			color: '#c47a1f',
			radius: 12
		},
		{
			id: 'feather',
			name: m.home_bench_tier_feather,
			desc: m.home_bench_desc_feather,
			badge: m.home_bench_badge_rec,
			downloadMb: 37,
			fullTop1: 69.6,
			fullTop3: 78.8,
			xiaoheTop1: 70.2,
			xiaoheTop3: 79.5,
			macP50: 4.26,
			macP95: 11.12,
			macRamMb: 76,
			winP50: 13.83,
			winP95: 36.57,
			winRamMb: 77,
			color: '#579657',
			radius: 11.5
		},
		{
			id: 'flash',
			name: m.home_bench_tier_flash,
			desc: m.home_bench_desc_flash,
			downloadMb: 167,
			fullTop1: 70.2,
			fullTop3: 79.6,
			xiaoheTop1: 70.8,
			xiaoheTop3: 80.2,
			macP50: 7.24,
			macP95: 14.22,
			macRamMb: 255,
			winP50: 20.31,
			winP95: 38.71,
			winRamMb: 165,
			color: '#336f33',
			radius: 15.5
		},
		{
			id: 'pumpkin',
			name: m.home_bench_tier_pumpkin,
			desc: m.home_bench_desc_pumpkin,
			downloadMb: 194,
			fullTop1: 72.2,
			fullTop3: 81.0,
			xiaoheTop1: 72.8,
			xiaoheTop3: 81.7,
			macP50: 11.2,
			macP95: 21.72,
			macRamMb: 282,
			winP50: 29.94,
			winP95: 56.26,
			winRamMb: 210,
			color: '#1e4a22',
			radius: 17.5
		}
	];

	let platform = $state<Platform>('mac');
	let scheme = $state<Scheme>('full');
	let metric = $state<Metric>('top1');
	let selected = $state<TierId>('feather');

	// SVG 坐标系参数：顶部预留参考线标注空间，随容器自适应缩放
	const WIDTH = 580;
	const HEIGHT = 364;
	const PAD = { top: 34, right: 32, bottom: 52, left: 56 };
	const INNER_W = WIDTH - PAD.left - PAD.right;
	const INNER_H = HEIGHT - PAD.top - PAD.bottom;

	const xMax = $derived(platform === 'mac' ? 18 : 35);
	const xTicks = $derived(platform === 'mac' ? [0, 4, 8, 12, 16] : [0, 8, 16, 24, 32]);

	const yRange = $derived(
		metric === 'top1'
			? { min: 55, max: 75, ticks: [55, 60, 65, 70, 75] }
			: { min: 65, max: 85, ticks: [65, 70, 75, 80, 85] }
	);

	const xPos = (ms: number) => PAD.left + (ms / xMax) * INNER_W;
	const yPos = (pct: number) =>
		PAD.top + ((yRange.max - pct) / (yRange.max - yRange.min)) * INNER_H;

	const latencyP50 = (tier: Tier) => (platform === 'mac' ? tier.macP50 : tier.winP50);
	const latencyP95 = (tier: Tier) => (platform === 'mac' ? tier.macP95 : tier.winP95);
	const ramMb = (tier: Tier) => (platform === 'mac' ? tier.macRamMb : tier.winRamMb);
	const top1 = (tier: Tier) => (scheme === 'full' ? tier.fullTop1 : tier.xiaoheTop1);
	const top3 = (tier: Tier) => (scheme === 'full' ? tier.fullTop3 : tier.xiaoheTop3);
	const activeAcc = (tier: Tier) => (metric === 'top1' ? top1(tier) : top3(tier));

	/** 参考线：macOS 只标 60 Hz（五档全在一帧内），Windows 同时标 60 Hz 与 30 ms 感知线 */
	const refLines = $derived(
		platform === 'mac'
			? [
					{
						ms: 16.7,
						label: m.home_bench_ref_60hz(),
						color: '#336f33',
						anchor: 'end' as const,
						dx: -4
					}
				]
			: [
					{
						ms: 16.7,
						label: m.home_bench_ref_60hz(),
						color: '#336f33',
						anchor: 'middle' as const,
						dx: 0
					},
					{
						ms: 30,
						label: m.home_bench_ref_30ms(),
						color: '#b46918',
						anchor: 'middle' as const,
						dx: 0
					}
				]
	);

	/** 各点的文字标签偏移，Mac / Windows × 首选 / 前三各一套，避免重叠与裁切 */
	function labelOffset(id: TierId): { dx: number; dy: number; anchor: 'start' | 'middle' | 'end' } {
		if (id === 'base') return { dx: 13, dy: 4, anchor: 'start' };

		if (metric === 'top3') {
			switch (id) {
				case 'feather':
					return { dx: -16, dy: 4, anchor: 'end' };
				case 'flash':
					return { dx: -4, dy: -22, anchor: 'middle' };
				case 'tongbian':
					return { dx: 0, dy: 25, anchor: 'middle' };
				case 'pumpkin':
					return platform === 'mac'
						? { dx: 22, dy: 4, anchor: 'start' }
						: { dx: 6, dy: 30, anchor: 'end' };
			}
		}

		switch (id) {
			case 'feather':
				return { dx: -15, dy: -8, anchor: 'end' };
			case 'flash':
				return { dx: 0, dy: -22, anchor: 'middle' };
			case 'tongbian':
				return { dx: 0, dy: 25, anchor: 'middle' };
			case 'pumpkin':
				return platform === 'mac'
					? { dx: 22, dy: 4, anchor: 'start' }
					: { dx: 6, dy: -24, anchor: 'end' };
		}
	}

	const points = $derived(
		tiers.map((tier) => {
			const p50 = latencyP50(tier);
			const acc = activeAcc(tier);
			return {
				tier,
				cx: xPos(p50),
				cy: yPos(acc),
				p50,
				p95: latencyP95(tier),
				ram: ramMb(tier),
				top1: top1(tier),
				top3: top3(tier),
				acc,
				label: labelOffset(tier.id)
			};
		})
	);

	/** 按当前指标动态计算真正的非支配帕累托前沿（越靠左越快、越靠上越准） */
	const paretoPath = $derived.by(() => {
		const sorted = [...points].sort((a, b) => a.p50 - b.p50 || b.acc - a.acc);
		const frontier: typeof sorted = [];
		let bestAcc = -Infinity;
		for (const point of sorted) {
			if (point.acc > bestAcc) {
				frontier.push(point);
				bestAcc = point.acc;
			}
		}
		return frontier
			.map(
				(point, index) => `${index === 0 ? 'M' : 'L'} ${point.cx.toFixed(1)} ${point.cy.toFixed(1)}`
			)
			.join(' ');
	});

	const active = $derived(points.find((point) => point.tier.id === selected) ?? points[2]);
</script>

<div class="mt-14 rounded-[28px] bg-band p-6 desk:p-9">
	<div class="flex flex-col justify-between gap-4 wide:flex-row wide:items-end">
		<div>
			<h3 class="text-[22px] leading-[1.25] font-bold tracking-[-.01em] desk:text-[26px]">
				{m.home_bench_title()}
			</h3>
			<p class="mt-1.5 text-[14px] leading-[1.6] text-muted">{m.home_bench_subtitle()}</p>
		</div>

		<div class="flex flex-wrap items-center gap-2">
			<div
				class="inline-flex gap-1 rounded-full bg-black/6 p-[3px]"
				role="tablist"
				aria-label={m.home_bench_platform_label()}
			>
				{#each [['mac', m.home_bench_mac], ['win', m.home_bench_win]] as const as [id, label] (id)}
					<button
						type="button"
						role="tab"
						aria-selected={platform === id}
						class="rounded-full px-3.5 py-1.5 text-[13px] transition-colors {platform === id
							? 'bg-white font-semibold text-ink shadow-[0_1px_3px_#00000018]'
							: 'text-muted hover:text-ink'}"
						onclick={() => (platform = id)}
					>
						{label()}
					</button>
				{/each}
			</div>

			<div
				class="inline-flex gap-1 rounded-full bg-black/6 p-[3px]"
				role="tablist"
				aria-label={m.home_bench_scheme_label()}
			>
				{#each [['full', m.home_schemes_full], ['xiaohe', m.home_schemes_xiaohe]] as const as [id, label] (id)}
					<button
						type="button"
						role="tab"
						aria-selected={scheme === id}
						class="rounded-full px-3.5 py-1.5 text-[13px] transition-colors {scheme === id
							? 'bg-white font-semibold text-ink shadow-[0_1px_3px_#00000018]'
							: 'text-muted hover:text-ink'}"
						onclick={() => (scheme = id)}
					>
						{label()}
					</button>
				{/each}
			</div>

			<div
				class="inline-flex gap-1 rounded-full bg-black/6 p-[3px]"
				role="tablist"
				aria-label={m.home_bench_metric_label()}
			>
				{#each [['top1', m.home_bench_metric_top1], ['top3', m.home_bench_metric_top3]] as const as [id, label] (id)}
					<button
						type="button"
						role="tab"
						aria-selected={metric === id}
						class="rounded-full px-3.5 py-1.5 text-[13px] transition-colors {metric === id
							? 'bg-white font-semibold text-ink shadow-[0_1px_3px_#00000018]'
							: 'text-muted hover:text-ink'}"
						onclick={() => (metric = id)}
					>
						{label()}
					</button>
				{/each}
			</div>
		</div>
	</div>

	<div class="mt-7 grid gap-6 wide:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] wide:items-stretch">
		<!-- 左：帕累托散点图（纯 SVG，无第三方图表库开销） -->
		<div class="flex flex-col justify-between rounded-[22px] bg-white p-5 desk:p-6">
			<svg
				viewBox="0 0 {WIDTH} {HEIGHT}"
				class="h-auto w-full select-none"
				role="img"
				aria-label={m.home_bench_chart_label()}
			>
				<!-- 水平网格线 + Y 轴刻度 -->
				{#each yRange.ticks as tick (tick)}
					{@const y = yPos(tick)}
					<line
						x1={PAD.left}
						y1={y}
						x2={WIDTH - PAD.right}
						y2={y}
						stroke="#ececef"
						stroke-width="1"
					/>
					<text x={PAD.left - 10} y={y + 4} text-anchor="end" fill="#6e6e73" font-size="11.5">
						{tick}%
					</text>
				{/each}

				<!-- 垂直网格线 + X 轴刻度 -->
				{#each xTicks as tick (tick)}
					{@const x = xPos(tick)}
					<line
						x1={x}
						y1={PAD.top}
						x2={x}
						y2={HEIGHT - PAD.bottom}
						stroke="#f2f2f5"
						stroke-width="1"
					/>
					<text
						{x}
						y={HEIGHT - PAD.bottom + 18}
						text-anchor="middle"
						fill="#6e6e73"
						font-size="11.5"
					>
						{tick} ms
					</text>
				{/each}

				<!-- 60 Hz (16.7 ms) 与 30 ms 感知参考线 -->
				{#each refLines as ref (ref.ms)}
					{@const x = xPos(ref.ms)}
					<line
						x1={x}
						y1={PAD.top}
						x2={x}
						y2={HEIGHT - PAD.bottom}
						stroke={ref.color}
						stroke-width="1.2"
						stroke-dasharray="4 4"
						opacity="0.45"
					/>
					<text
						x={x + ref.dx}
						y={PAD.top - 10}
						text-anchor={ref.anchor}
						fill={ref.color}
						font-size="11"
						font-weight="600"
						opacity="0.82"
					>
						{ref.label}
					</text>
				{/each}

				<!-- 坐标轴底线 -->
				<line
					x1={PAD.left}
					y1={HEIGHT - PAD.bottom}
					x2={WIDTH - PAD.right}
					y2={HEIGHT - PAD.bottom}
					stroke="#d8d8de"
					stroke-width="1"
				/>
				<line
					x1={PAD.left}
					y1={PAD.top}
					x2={PAD.left}
					y2={HEIGHT - PAD.bottom}
					stroke="#d8d8de"
					stroke-width="1"
				/>

				<!-- 左上角方向提示 -->
				<text
					x={PAD.left + 10}
					y={PAD.top + 16}
					fill="#336f33"
					font-size="11.5"
					font-weight="600"
					opacity="0.85"
				>
					{m.home_bench_ideal()}
				</text>

				<!-- 动态帕累托前沿虚线 -->
				<path
					d={paretoPath}
					fill="none"
					stroke="#336f33"
					stroke-width="1.6"
					stroke-dasharray="5 5"
					opacity="0.4"
				/>

				<!-- 轴标题 -->
				<text
					x={PAD.left + INNER_W / 2}
					y={HEIGHT - 10}
					text-anchor="middle"
					fill="#6e6e73"
					font-size="12"
				>
					{m.home_bench_axis_x()}
				</text>
				<text
					x={16}
					y={PAD.top + INNER_H / 2}
					text-anchor="middle"
					fill="#6e6e73"
					font-size="12"
					transform="rotate(-90 16 {PAD.top + INNER_H / 2})"
				>
					{metric === 'top1' ? m.home_bench_axis_y() : m.home_bench_axis_y_top3()}
				</text>

				<!-- 5 档数据点 -->
				{#each points as point (point.tier.id)}
					{@const isSelected = point.tier.id === active.tier.id}
					<g
						class="point cursor-pointer outline-none"
						role="button"
						tabindex="0"
						aria-label="{point.tier.name()}：{point.acc.toFixed(1)}%，{point.p50.toFixed(1)} ms"
						aria-pressed={isSelected}
						onmouseenter={() => (selected = point.tier.id)}
						onfocus={() => (selected = point.tier.id)}
						onclick={() => (selected = point.tier.id)}
						onkeydown={(event) => {
							if (event.key === 'Enter' || event.key === ' ') {
								event.preventDefault();
								selected = point.tier.id;
							}
						}}
					>
						{#if isSelected}
							<circle
								cx={point.cx}
								cy={point.cy}
								r={point.tier.radius + 7}
								fill={point.tier.color}
								opacity="0.14"
							/>
						{/if}

						<!-- 仅键盘 Tab 聚焦时显示贴合气泡的圆形焦点环，鼠标点击不出方框 -->
						<circle
							class="focus-ring"
							cx={point.cx}
							cy={point.cy}
							r={point.tier.radius + 5}
							fill="none"
							stroke="#94be52"
							stroke-width="2.5"
						/>

						{#if point.tier.id === 'base'}
							<circle
								cx={point.cx}
								cy={point.cy}
								r={point.tier.radius}
								fill="#ffffff"
								stroke={point.tier.color}
								stroke-width={isSelected ? '3' : '2.2'}
							/>
						{:else}
							<circle
								cx={point.cx}
								cy={point.cy}
								r={point.tier.radius}
								fill={point.tier.color}
								fill-opacity={isSelected ? '0.96' : '0.82'}
								stroke="#ffffff"
								stroke-width={isSelected ? '2.5' : '1.5'}
							/>
						{/if}

						<text
							x={point.cx + point.label.dx}
							y={point.cy + point.label.dy}
							text-anchor={point.label.anchor}
							fill={isSelected ? '#1d1d1f' : '#515157'}
							font-size={isSelected ? '12.5' : '12'}
							font-weight={isSelected ? '700' : '500'}
						>
							{point.tier.name()}
						</text>
					</g>
				{/each}
			</svg>

			<!-- 图例 -->
			<div
				class="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-3.5 text-[12px] text-muted"
			>
				<div class="flex flex-wrap items-center gap-x-4 gap-y-1.5">
					<span class="inline-flex items-center gap-1.5">
						<span class="size-2.5 rounded-full border-2 border-[#7c858c] bg-white"></span>
						{m.home_bench_route_trigram()}
					</span>
					<span class="inline-flex items-center gap-1.5">
						<span class="size-2.5 rounded-full bg-[#c47a1f]"></span>
						{m.home_bench_route_p2c()}
					</span>
					<span class="inline-flex items-center gap-1.5">
						<span class="size-2.5 rounded-full bg-teal"></span>
						{m.home_bench_route_rerank()}
					</span>
				</div>
				<span>{m.home_bench_bubble_hint()}</span>
			</div>
		</div>

		<!-- 右：五档交互列表 + 当前选中档位详情 -->
		<div class="flex flex-col gap-2.5">
			{#each points as point (point.tier.id)}
				{@const isSelected = point.tier.id === active.tier.id}
				<button
					type="button"
					class="w-full rounded-[18px] border px-4 py-3.5 text-left transition-all {isSelected
						? 'border-teal/35 bg-white shadow-[0_6px_20px_#0000000d]'
						: 'border-transparent bg-white/65 hover:bg-white'}"
					onmouseenter={() => (selected = point.tier.id)}
					onfocus={() => (selected = point.tier.id)}
					onclick={() => (selected = point.tier.id)}
				>
					<div class="flex items-center justify-between gap-3">
						<div class="flex min-w-0 items-center gap-2.5">
							<span
								class="size-2.5 shrink-0 rounded-full {point.tier.id === 'base'
									? 'border-2 border-[#7c858c] bg-white'
									: ''}"
								style={point.tier.id === 'base' ? undefined : `background:${point.tier.color}`}
							></span>
							<span class="truncate text-[15px] font-semibold text-ink">
								{point.tier.name()}
							</span>
							{#if point.tier.badge}
								<span
									class="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium {point.tier
										.id === 'tongbian'
										? 'bg-[#c47a1f]/12 text-[#9a5c12]'
										: point.tier.id === 'feather'
											? 'bg-teal/12 text-teal-dark'
											: 'bg-black/6 text-muted'}"
								>
									{point.tier.badge()}
								</span>
							{/if}
						</div>

						<div class="flex shrink-0 items-baseline gap-3 tabular-nums">
							<span class="text-[16px] font-bold text-ink">{point.acc.toFixed(1)}%</span>
							<span class="text-[12.5px] text-muted">{point.p50.toFixed(1)} ms</span>
						</div>
					</div>

					{#if isSelected}
						<p class="mt-2 text-[13px] leading-[1.6] text-muted">
							{point.tier.desc()}
						</p>
						<div
							class="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line/80 pt-2 text-[12px] text-muted tabular-nums"
						>
							{#if metric === 'top1'}
								<span>
									{m.home_bench_metric_top3()}
									<strong class="font-semibold text-ink">{point.top3.toFixed(1)}%</strong>
								</span>
							{:else}
								<span>
									{m.home_bench_metric_top1()}
									<strong class="font-semibold text-ink">{point.top1.toFixed(1)}%</strong>
								</span>
							{/if}
							<span>
								{m.home_bench_metric_p95()}
								<strong class="font-semibold text-ink">{point.p95.toFixed(1)} ms</strong>
							</span>
							<span>
								{m.home_bench_metric_ram()}
								<strong class="font-semibold text-ink">+{point.ram} MB</strong>
							</span>
							<span>
								{m.home_bench_metric_size()}
								<strong class="font-semibold text-ink">
									{point.tier.downloadMb === null
										? m.home_bench_size_bundled()
										: `~${point.tier.downloadMb} MB`}
								</strong>
							</span>
						</div>
					{/if}
				</button>
			{/each}
		</div>
	</div>

	<div class="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
		<p class="min-w-0 flex-1 text-[12.5px] leading-[1.65] text-muted">
			{m.home_bench_footnote()}
		</p>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- 站内链接经 localized()：先 resolve()，再加语言前缀 -->
		<a
			class="inline-flex shrink-0 items-center gap-0.5 text-[13px] font-medium text-teal hover:underline"
			href={localized(resolve('/docs/[...path]', { path: 'input/model-benchmark' }))}
		>
			{m.home_bench_method_link()}<CaretRightIcon size={13} />
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</div>
</div>

<style>
	.point:focus {
		outline: none;
	}
	.focus-ring {
		opacity: 0;
		pointer-events: none;
	}
	.point:focus-visible .focus-ring {
		opacity: 1;
	}
</style>

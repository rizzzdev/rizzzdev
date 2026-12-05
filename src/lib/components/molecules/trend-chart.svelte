<script lang="ts">
	interface TrendChartProps {
		labels: string[];
		visits: number[];
		unique: number[];
	}

	let { labels, visits, unique }: TrendChartProps = $props();

	const CHART_WIDTH = 800;
	const CHART_HEIGHT = 224;
	const PAD_X = 12;
	const PAD_Y = 12;
	const TOOLTIP_EDGE_PADDING = 12;

	interface Point {
		x: number;
		y: number;
	}

	const maxValue = $derived(Math.max(0, ...visits, ...unique));
	/** Sumbu Y dibulatkan ke kelipatan 10 agar garis grid cantik. */
	const roundedMax = $derived(Math.ceil(maxValue / 10) * 10 || 10);

	function pointAt(index: number, value: number, length: number): Point {
		const xCoordinate = PAD_X + (index * (CHART_WIDTH - PAD_X * 2)) / Math.max(1, length - 1);
		const yCoordinate = CHART_HEIGHT - PAD_Y - (value / roundedMax) * (CHART_HEIGHT - PAD_Y * 2);
		return { x: xCoordinate, y: yCoordinate };
	}

	const pointsVisits = $derived(visits.map((value, index) => pointAt(index, value, visits.length)));
	const pointsUnique = $derived(unique.map((value, index) => pointAt(index, value, unique.length)));

	const toLinePath = (points: Point[]): string =>
		points
			.map(
				(point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)},${point.y.toFixed(1)}`
			)
			.join(' ');

	const areaPath = $derived.by(() => {
		if (pointsVisits.length === 0) return '';
		const first = pointsVisits[0];
		const last = pointsVisits[pointsVisits.length - 1];
		const baseline = CHART_HEIGHT - PAD_Y;
		return `${toLinePath(pointsVisits)} L${last.x.toFixed(1)},${baseline} L${first.x.toFixed(1)},${baseline} Z`;
	});

	const gridLines = $derived(
		[0, 0.25, 0.5, 0.75, 1].map((step) => {
			const yPosition = CHART_HEIGHT - PAD_Y - step * (CHART_HEIGHT - PAD_Y * 2);
			return { y: yPosition.toFixed(1) };
		})
	);

	const pathVisits = $derived(toLinePath(pointsVisits));
	const pathUnique = $derived(toLinePath(pointsUnique));

	let hoverIndex = $state<number | null>(null);
	let chartElement: HTMLDivElement;

	function onPointerMove(event: PointerEvent) {
		if (!chartElement) return;
		const bounds = chartElement.getBoundingClientRect();
		const ratio = (event.clientX - bounds.left) / bounds.width;
		hoverIndex = Math.max(0, Math.min(labels.length - 1, Math.round(ratio * (labels.length - 1))));
	}

	const hoverPoint = $derived(hoverIndex !== null ? pointsVisits[hoverIndex] : null);
	const hoverUniquePoint = $derived(hoverIndex !== null ? pointsUnique[hoverIndex] : null);

	const tooltipText = $derived(
		hoverIndex !== null
			? `${labels[hoverIndex]} · ${visits[hoverIndex]} visits · ${unique[hoverIndex]} unique`
			: ''
	);

	const tooltipLeft = $derived(
		hoverPoint
			? `${Math.max(TOOLTIP_EDGE_PADDING, Math.min(100 - TOOLTIP_EDGE_PADDING, (hoverPoint.x / CHART_WIDTH) * 100))}%`
			: '50%'
	);

	const tooltipTop = $derived(
		hoverPoint && hoverUniquePoint
			? `${(Math.min(hoverPoint.y, hoverUniquePoint.y) / CHART_HEIGHT) * 100}%`
			: '0%'
	);
</script>

<div
	bind:this={chartElement}
	class="relative"
	role="img"
	aria-label="Visitor trend chart"
	onpointermove={onPointerMove}
	onpointerleave={() => (hoverIndex = null)}
>
	<svg
		class="block h-56 w-full"
		viewBox="0 0 800 224"
		preserveAspectRatio="none"
		aria-hidden="true"
	>
		<defs>
			<linearGradient id="trendAreaGradient" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="var(--text)" stop-opacity="0.16" />
				<stop offset="100%" stop-color="var(--text)" stop-opacity="0" />
			</linearGradient>
		</defs>
		{#each gridLines as gridLine (gridLine.y)}
			<line class="trend-grid-line" x1="0" x2={CHART_WIDTH} y1={gridLine.y} y2={gridLine.y} />
		{/each}
		<path class="trend-area" d={areaPath} />
		<path class="trend-line" d={pathVisits} />
		<path class="trend-line trend-line-unique" d={pathUnique} />
		{#if hoverIndex !== null && hoverPoint && hoverUniquePoint}
			<line class="trend-crosshair" x1={hoverPoint.x} x2={hoverPoint.x} y1="8" y2="216" />
			<circle class="trend-dot" cx={hoverPoint.x} cy={hoverPoint.y} r="4" />
			<circle
				class="trend-dot trend-dot-unique"
				cx={hoverUniquePoint.x}
				cy={hoverUniquePoint.y}
				r="4"
			/>
		{/if}
	</svg>
	{#if hoverIndex !== null && hoverPoint}
		<div class="trend-tooltip" style:left={tooltipLeft} style:top={tooltipTop}>
			{tooltipText}
		</div>
	{/if}
</div>

<style>
	.trend-grid-line {
		stroke: var(--border);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}
	.trend-line {
		fill: none;
		stroke: var(--text);
		stroke-width: 1.5;
		vector-effect: non-scaling-stroke;
	}
	.trend-line-unique {
		stroke: var(--text-muted);
		stroke-dasharray: 5 5;
	}
	.trend-area {
		fill: url(#trendAreaGradient);
		pointer-events: none;
	}
	.trend-crosshair {
		stroke: var(--border-strong);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
		pointer-events: none;
	}
	.trend-dot {
		fill: var(--bg);
		stroke: var(--text);
		stroke-width: 1.5;
		pointer-events: none;
	}
	.trend-dot-unique {
		stroke: var(--text-muted);
	}
	.trend-tooltip {
		position: absolute;
		z-index: 5;
		padding: 8px 12px;
		background: var(--text);
		color: var(--bg);
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: 0.08em;
		white-space: nowrap;
		pointer-events: none;
		transform: translate(-50%, -115%);
	}
</style>

<script lang="ts">
	import { CollapseSection, SourceList, StatCard, TrendChart } from '$lib/components';
	import { fetchVisitorSummary, type VisitorSummary } from '$lib/features/analytics';
	import type { AdminSession } from '$lib/features/api';

	interface AdminVisitorsProps {
		session: AdminSession;
	}

	let { session }: AdminVisitorsProps = $props();

	const RANGES = [7, 14, 30] as const;
	type Range = (typeof RANGES)[number];

	let range = $state<Range>(14);
	let summary = $state<VisitorSummary | null>(null);
	let isLoading = $state(true);
	/** Naik setiap fetch baru — respon basi (range lama) diabaikan. */
	let requestSequence = 0;

	$effect(() => {
		const currentRequest = ++requestSequence;
		isLoading = true;
		void fetchVisitorSummary(session, range).then((result) => {
			if (currentRequest !== requestSequence) return;
			summary = result;
			isLoading = false;
		});
	});

	const totals = $derived(summary?.totals ?? null);

	const uniqueRatio = $derived(
		totals && totals.visits > 0
			? `${Math.round((totals.uniqueVisitors / totals.visits) * 100)}% of visits`
			: '—'
	);

	const pagesPerVisit = $derived(
		totals && totals.visits > 0
			? `${(totals.pageViews / totals.visits).toFixed(1)} pages / visit`
			: '—'
	);

	const sources = $derived(
		summary?.sources.map((source) => ({
			label: source.name,
			visits: source.visits,
			percent: source.percent
		})) ?? []
	);

	const countries = $derived(
		summary?.countries.map((country) => ({
			label: country.code ? `${country.code} · ${country.name}` : country.name,
			visits: country.visits,
			percent: country.percent
		})) ?? []
	);

	const peakDay = $derived.by(() => {
		if (!summary || summary.trend.length === 0) return '—';
		const peak = summary.trend.reduce((max, point) => (point.visits > max.visits ? point : max));
		return `${peak.day} · ${peak.visits}`;
	});

	const averageVisits = $derived(
		summary && summary.trend.length > 0
			? String(
					Math.round(
						summary.trend.reduce((sum, point) => sum + point.visits, 0) / summary.trend.length
					)
				)
			: '—'
	);
</script>

<CollapseSection title="VISITORS — LAST {range} DAYS">
	<div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
		<StatCard
			label="Total Visits"
			value={totals ? String(totals.visits) : '—'}
			meta="visits recorded"
		/>
		<StatCard
			label="Unique Visitors"
			value={totals ? String(totals.uniqueVisitors) : '—'}
			meta={uniqueRatio}
		/>
		<StatCard
			label="Today"
			value={totals ? String(totals.todayVisits) : '—'}
			meta="visits today"
			accent
		/>
		<StatCard
			label="Page Views"
			value={totals ? String(totals.pageViews) : '—'}
			meta={pagesPerVisit}
		/>
	</div>

	<div class="card mt-8 p-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<span class="label-micro">
				Visits &amp; unique — last {range} days
			</span>
			<div class="flex gap-2" role="group" aria-label="Chart range">
				{#each RANGES as option (option)}
					<button
						type="button"
						class="filter-pill"
						aria-pressed={option === range}
						onclick={() => (range = option)}
					>
						{option}D
					</button>
				{/each}
			</div>
		</div>

		{#if isLoading}
			<p class="py-16 text-center font-mono text-micro tracking-label text-ink-faint uppercase">
				Loading analytics…
			</p>
		{:else if summary}
			<TrendChart
				labels={summary.trend.map((point) => point.day)}
				visits={summary.trend.map((point) => point.visits)}
				unique={summary.trend.map((point) => point.unique)}
			/>
			<div
				class="mt-4 flex flex-wrap gap-4 font-mono text-caption tracking-mono-sm text-ink-faint uppercase"
			>
				<span class="inline-flex items-center gap-2">
					<i class="size-4 border-t border-ink" aria-hidden="true"></i>
					Visits
				</span>
				<span class="inline-flex items-center gap-2">
					<i class="size-4 border-t border-dashed border-ink-faint" aria-hidden="true"></i>
					Unique
				</span>
				<span>Peak: <b class="text-ink">{peakDay}</b></span>
				<span>Avg / day: <b class="text-ink">{averageVisits}</b></span>
			</div>
		{:else}
			<p class="py-16 text-center font-mono text-micro tracking-label text-ink-faint uppercase">
				Analytics tidak tersedia — pastikan API CMS berjalan.
			</p>
		{/if}
	</div>

	<div class="mt-8 grid gap-4 lg:grid-cols-2">
		<div class="card p-6">
			<h3 class="label-micro mb-6">Top sources</h3>
			<SourceList items={sources} />
		</div>
		<div class="card p-6">
			<h3 class="label-micro mb-6">Asal negara</h3>
			<SourceList items={countries} />
		</div>
	</div>
</CollapseSection>

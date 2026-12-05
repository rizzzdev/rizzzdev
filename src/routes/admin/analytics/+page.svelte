<script lang="ts">
	import type { PageData } from './$types';
	import { DataTable } from '$lib/components/organisms';
	import { Badge, StatCard } from '$lib/components/atoms';
	import { formatToWIB } from '$lib/modules/shared';

	interface PageProperties {
		data: PageData;
	}

	let { data }: PageProperties = $props();
</script>

<svelte:head>
	<title>Analytics CMS — rizzzdev</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<!-- Page Header in Content Container -->
	<div>
		<h1 class="text-2xl font-bold tracking-tight text-ink">Traffic Analytics</h1>
		<p class="mt-1 text-xs text-ink-mute">
			Log kunjungan pengunjung website, sumber traffic, dan sebaran geografis.
		</p>
	</div>
	<!-- Summary Stat Cards -->
	<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
		<StatCard
			value={data.analyticsSummary.totalVisits}
			label="Total Kunjungan"
			delta="Semua Sumber"
		/>
		<StatCard
			value={data.analyticsSummary.directVisits}
			label="Direct Traffic"
			delta="Ketik URL langsung"
		/>
		<StatCard
			value={data.analyticsSummary.searchVisits}
			label="Search Engines"
			delta="Google, Bing, dll"
		/>
		<StatCard
			value={data.analyticsSummary.socialVisits}
			label="Social & Media"
			delta="GitHub, LinkedIn"
		/>
		<StatCard
			value={data.analyticsSummary.referralVisits}
			label="Referral External"
			delta="Tautan luar"
		/>
	</div>

	<!-- 4-State UI Matrix Data Table -->
	<DataTable
		items={data.recentVisits}
		emptyTitle="Belum Ada Data Kunjungan"
		emptyDescription="Log traffic kunjungan belum tercatat."
		emptyIcon="insights"
	>
		{#snippet header()}
			<tr>
				<th class="px-4 py-3">Waktu Kunjungan</th>
				<th class="px-4 py-3">Path Halaman</th>
				<th class="px-4 py-3">Sumber (Source)</th>
				<th class="px-4 py-3">Negara</th>
				<th class="px-4 py-3">IP Address</th>
				<th class="px-4 py-3">Referrer</th>
			</tr>
		{/snippet}

		{#snippet row(visitRecord)}
			<tr class="transition-colors hover:bg-white/5">
				<td class="text-muted-foreground px-4 py-3 font-mono text-xs"
					>{formatToWIB(visitRecord.createdAt)}</td
				>
				<td class="text-foreground px-4 py-3 font-mono text-xs font-semibold">{visitRecord.path}</td
				>
				<td class="px-4 py-3">
					<Badge
						variant="outline"
						class="text-[10px] uppercase {visitRecord.source === 'DIRECT'
							? 'border-neutral-500'
							: visitRecord.source === 'SEARCH'
								? 'border-emerald-500 text-emerald-400'
								: visitRecord.source === 'SOCIAL'
									? 'border-sky-500 text-sky-400'
									: 'border-amber-500 text-amber-400'}"
					>
						{visitRecord.source}
					</Badge>
				</td>
				<td class="text-muted-foreground px-4 py-3 text-xs">
					{visitRecord.countryName} ({visitRecord.countryCode})
				</td>
				<td class="text-muted-foreground px-4 py-3 font-mono text-xs"
					>{visitRecord.ipAddress || '-'}</td
				>
				<td class="text-muted-foreground max-w-xs truncate px-4 py-3 font-mono text-xs"
					>{visitRecord.referrer || '(langsung)'}</td
				>
			</tr>
		{/snippet}
	</DataTable>
</div>

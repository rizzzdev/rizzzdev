<script lang="ts">
	interface SourceListProps {
		items: { label: string; visits: number; percent: number }[];
	}

	let { items }: SourceListProps = $props();
</script>

<div class="flex flex-col gap-4">
	{#each items as item (item.label)}
		<div>
			<div class="mb-2 flex items-baseline justify-between gap-2">
				<span class="font-mono text-xs font-semibold tracking-label text-ink-soft uppercase">
					{item.label}
				</span>
				<span class="font-mono text-xs tracking-mono-sm text-ink-faint">
					<b class="text-ink">{item.percent}%</b> · {item.visits} visits
				</span>
			</div>
			<div class="h-1 overflow-hidden border border-line bg-base-alt">
				<div class="h-full bg-ink" style:width="{item.percent}%"></div>
			</div>
		</div>
	{/each}
</div>

<script lang="ts">
	import { Button, Icon, Spinner } from '$lib/components/atoms';

	interface BulkActionBarProperties {
		selectedCount: number;
		isDeleting?: boolean;
		itemLabel?: string;
		ondelete: () => void;
		onclear: () => void;
	}

	let {
		selectedCount,
		isDeleting = false,
		itemLabel = 'item',
		ondelete,
		onclear
	}: BulkActionBarProperties = $props();
</script>

{#if selectedCount > 0}
	<div
		class="flex flex-wrap items-center justify-between gap-3 border border-line-soft bg-surface-2 px-4 py-2.5"
		role="region"
		aria-label="Aksi massal"
	>
		<div class="flex items-center gap-2.5">
			<span
				class="inline-flex h-5 min-w-5 items-center justify-center bg-ink px-1.5 font-mono text-[11px] font-bold text-base"
			>
				{selectedCount}
			</span>
			<span class="text-xs font-medium text-ink">
				{selectedCount} {itemLabel} dipilih
			</span>
		</div>

		<div class="flex items-center gap-2">
			<Button
				type="button"
				variant="outline"
				disabled={isDeleting}
				onclick={onclear}
				class="h-8 px-3 text-xs"
			>
				Batal Pilih
			</Button>
			<button
				type="button"
				disabled={isDeleting}
				onclick={ondelete}
				class="inline-flex h-8 items-center gap-1.5 border border-red-500/50 bg-red-500/15 px-3 font-mono text-xs font-semibold text-red-400 transition-colors hover:border-red-400 hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-50"
			>
				{#if isDeleting}
					<Spinner size={14} />
					<span>Menghapus...</span>
				{:else}
					<Icon name="delete" size={15} />
					<span>Hapus Terpilih ({selectedCount})</span>
				{/if}
			</button>
		</div>
	</div>
{/if}

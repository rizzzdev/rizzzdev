<script lang="ts">
	import { Button, Icon } from '$lib/components/atoms';

	interface PaginationControlProperties {
		currentPage: number;
		totalPages: number;
		totalItems?: number;
		pageSize?: number;
		class?: string;
		onpagechange?: (targetPage: number) => void;
	}

	let {
		currentPage = 1,
		totalPages = 1,
		totalItems,
		pageSize = 10,
		class: className = '',
		onpagechange
	}: PaginationControlProperties = $props();

	function computeSmartPageNumbers(activePage: number, maxPages: number): (number | '...')[] {
		const safeMaxPages = Math.max(1, maxPages);
		if (safeMaxPages <= 7) {
			return Array.from({ length: safeMaxPages }, (_, pageIndex) => pageIndex + 1);
		}

		if (activePage <= 3) {
			return [1, 2, 3, 4, '...', safeMaxPages];
		}

		if (activePage >= safeMaxPages - 2) {
			return [1, '...', safeMaxPages - 3, safeMaxPages - 2, safeMaxPages - 1, safeMaxPages];
		}

		return [1, '...', activePage - 1, activePage, activePage + 1, '...', safeMaxPages];
	}

	const smartPages = $derived(computeSmartPageNumbers(currentPage, totalPages));

	const itemStart = $derived((currentPage - 1) * pageSize + 1);
	const itemEnd = $derived(
		totalItems !== undefined ? Math.min(currentPage * pageSize, totalItems) : currentPage * pageSize
	);

	function goToPage(targetPageNumber: number): void {
		if (targetPageNumber >= 1 && targetPageNumber <= totalPages && onpagechange) {
			onpagechange(targetPageNumber);
		}
	}

	function navigateToPreviousPage(): void {
		if (currentPage > 1 && onpagechange) {
			onpagechange(currentPage - 1);
		}
	}

	function navigateToNextPage(): void {
		if (currentPage < totalPages && onpagechange) {
			onpagechange(currentPage + 1);
		}
	}
</script>

<div
	class="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-mute {className}"
>
	<div>
		{#if totalItems !== undefined && totalItems > 0}
			<span class="text-xs">
				Menampilkan <strong class="text-ink">{itemStart}</strong>–<strong class="text-ink">{itemEnd}</strong> dari <strong class="text-ink">{totalItems}</strong> data
			</span>
		{:else if totalItems !== undefined}
			<span class="text-xs">Tidak ada data untuk ditampilkan</span>
		{/if}
	</div>

	<div class="flex items-center gap-2">
		<!-- Previous Page Button -->
		<Button
			variant="outline"
			disabled={currentPage <= 1}
			onclick={navigateToPreviousPage}
			ariaLabel="Halaman sebelumnya"
			class="h-8 px-2.5 text-xs"
		>
			<Icon name="chevron_left" size={16} />
			<span class="hidden sm:inline">Sebelumnya</span>
		</Button>

		<!-- Smart Numbered Page Buttons with Ellipsis -->
		<div class="flex items-center gap-1">
			{#each smartPages as pageItem, pageItemIndex (`${pageItem}-${pageItemIndex}`)}
				{#if typeof pageItem === 'number'}
					{@const isCurrent = pageItem === currentPage}
					<button
						type="button"
						class="flex size-8 items-center justify-center text-xs font-medium transition-colors {isCurrent
							? 'bg-ink font-bold text-base shadow-xs'
							: 'border border-line-soft bg-surface text-ink hover:bg-surface-2'}"
						aria-current={isCurrent ? 'page' : undefined}
						aria-label="Pindah ke halaman {pageItem}"
						onclick={() => goToPage(pageItem)}
					>
						{pageItem}
					</button>
				{:else}
					<span class="flex size-8 items-center justify-center font-mono text-xs text-ink-mute" aria-hidden="true">
						…
					</span>
				{/if}
			{/each}
		</div>

		<!-- Next Page Button -->
		<Button
			variant="outline"
			disabled={currentPage >= totalPages}
			onclick={navigateToNextPage}
			ariaLabel="Halaman berikutnya"
			class="h-8 px-2.5 text-xs"
		>
			<span class="hidden sm:inline">Berikutnya</span>
			<Icon name="chevron_right" size={16} />
		</Button>
	</div>
</div>

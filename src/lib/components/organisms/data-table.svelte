<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import { Skeleton } from '$lib/components/atoms';
	import { EmptyStateCard, ErrorAlert } from '$lib/components/molecules';

	interface DataTableProperties<T> {
		items: T[];
		isLoading?: boolean;
		errorMessage?: string | null;
		emptyTitle?: string;
		emptyDescription?: string;
		emptyIcon?: string;
		emptyAction?: Snippet;
		header: Snippet;
		row: Snippet<[T]>;
		pagination?: Snippet;
		onretry?: () => void;
		class?: string;
	}

	let {
		items,
		isLoading = false,
		errorMessage = null,
		emptyTitle = 'Belum Ada Data',
		emptyDescription = 'Data belum tersedia pada tampilan ini.',
		emptyIcon = 'inbox',
		emptyAction,
		header,
		row,
		pagination,
		onretry,
		class: className = ''
	}: DataTableProperties<T> = $props();
</script>

<div class="flex flex-col gap-4 {className}">
	{#if errorMessage}
		<!-- 4-State: ERROR STATE -->
		<ErrorAlert message={errorMessage} {onretry} />
	{:else if isLoading}
		<!-- 4-State: LOADING STATE -->
		<div class="border-border/60 overflow-hidden border bg-surface/40">
			<div class="border-border/60 border-b p-4">
				<Skeleton height="1.5rem" width="40%" />
			</div>
			<div class="divide-border/40 flex flex-col divide-y p-4">
				{#each [1, 2, 3, 4, 5] as skeletonIndex (skeletonIndex)}
					<div class="flex items-center justify-between py-3">
						<div class="flex flex-col gap-2">
							<Skeleton height="1rem" width="180px" />
							<Skeleton height="0.75rem" width="120px" />
						</div>
						<Skeleton height="2rem" width="80px" />
					</div>
				{/each}
			</div>
		</div>
	{:else if items.length === 0}
		<!-- 4-State: EMPTY STATE -->
		<EmptyStateCard
			iconName={emptyIcon}
			title={emptyTitle}
			description={emptyDescription}
			action={emptyAction}
		/>
	{:else}
		<!-- 4-State: POPULATED STATE -->
		<div class="border-border/60 overflow-x-auto border bg-surface/40">
			<table class="text-foreground w-full text-left text-sm">
				<thead
					class="border-border/60 text-muted-foreground border-b bg-white/5 text-xs font-semibold uppercase"
				>
					{@render header()}
				</thead>
				<tbody class="divide-border/40 divide-y">
					{#each items as tableItem (tableItem)}
						{@render row(tableItem)}
					{/each}
				</tbody>
			</table>
		</div>

		{#if pagination}
			<div class="pt-2">
				{@render pagination()}
			</div>
		{/if}
	{/if}
</div>

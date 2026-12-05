<script lang="ts">
	import { AdminCollectionHeader } from '$lib/components';
	import { nextUniqueId } from './unique-id';
	import type { Faq } from '$lib/data';

	let { items }: { items: Faq[] } = $props();

	const baseId = nextUniqueId('admin-faq');

	function add() {
		items.push({ q: '', a: '' });
	}
	function remove(index: number) {
		items.splice(index, 1);
	}
</script>

<div class="flex flex-col gap-2">
	<AdminCollectionHeader label="FAQ (optional — rich results)" onAdd={add} />
	{#each items as item, index (index)}
		<div class="flex items-start gap-2">
			<input
				id={`${baseId}-${index}-q`}
				bind:value={item.q}
				placeholder="Question"
				class="field flex-1"
			/>
			<input
				id={`${baseId}-${index}-a`}
				bind:value={item.a}
				placeholder="Answer"
				class="field flex-1"
			/>
			<button
				type="button"
				class="btn btn-outline px-3"
				onclick={() => remove(index)}
				aria-label="Remove FAQ row"
			>
				×
			</button>
		</div>
	{/each}
</div>

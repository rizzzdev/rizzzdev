<script lang="ts">
	import { AdminCollectionHeader } from '$lib/components';
	import { nextUniqueId } from './unique-id';

	let {
		label,
		items,
		textarea = false,
		placeholder,
		rows = 2
	}: {
		label: string;
		items: string[];
		textarea?: boolean;
		placeholder?: string;
		rows?: number;
	} = $props();

	const baseId = nextUniqueId('admin-list');

	function add() {
		items.push('');
	}
	function remove(index: number) {
		items.splice(index, 1);
	}
</script>

<div class="flex flex-col gap-2">
	<AdminCollectionHeader {label} onAdd={add} />
	{#each items as _, index (index)}
		<div class="flex items-start gap-2">
			{#if textarea}
				<textarea
					id={`${baseId}-${index}`}
					bind:value={items[index]}
					{placeholder}
					{rows}
					class="field min-h-16 flex-1 resize-y"></textarea>
			{:else}
				<input
					id={`${baseId}-${index}`}
					bind:value={items[index]}
					{placeholder}
					class="field flex-1"
				/>
			{/if}
			<button
				type="button"
				class="btn btn-outline px-3"
				onclick={() => remove(index)}
				aria-label={`Remove ${label} item`}
			>
				×
			</button>
		</div>
	{/each}
</div>

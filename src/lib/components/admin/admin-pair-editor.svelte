<script lang="ts">
	import { AdminCollectionHeader } from '$lib/components';
	import { nextUniqueId } from './unique-id';
	import type { ValueLabelPair } from '$lib/data';

	let {
		label,
		items,
		firstPlaceholder = 'Value',
		secondPlaceholder = 'Label'
	}: {
		label: string;
		items: ValueLabelPair[];
		firstPlaceholder?: string;
		secondPlaceholder?: string;
	} = $props();

	const baseId = nextUniqueId('admin-pair');

	function add() {
		items.push({ value: '', label: '' });
	}
	function remove(index: number) {
		items.splice(index, 1);
	}
</script>

<div class="flex flex-col gap-2">
	<AdminCollectionHeader {label} onAdd={add} />
	{#each items as pair, index (index)}
		<div class="flex items-start gap-2">
			<input
				id={`${baseId}-${index}-0`}
				bind:value={pair.value}
				placeholder={firstPlaceholder}
				class="field w-32 shrink-0"
			/>
			<input
				id={`${baseId}-${index}-1`}
				bind:value={pair.label}
				placeholder={secondPlaceholder}
				class="field flex-1"
			/>
			<button
				type="button"
				class="btn btn-outline px-3"
				onclick={() => remove(index)}
				aria-label={`Remove ${label} row`}
			>
				×
			</button>
		</div>
	{/each}
</div>

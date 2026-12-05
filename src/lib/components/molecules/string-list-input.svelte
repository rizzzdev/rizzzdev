<script lang="ts">
	import { Button, Icon } from '$lib/components/atoms';

	interface StringListInputProperties {
		name: string;
		label: string;
		items?: string[];
		placeholder?: string;
		addButtonLabel?: string;
		class?: string;
	}

	let {
		name,
		label,
		items = $bindable([]),
		placeholder = 'Tulis opsi...',
		addButtonLabel = 'Tambah Poin',
		class: className = ''
	}: StringListInputProperties = $props();

	function addItem(): void {
		items = [...items, ''];
	}

	function updateItem(targetIndex: number, newValue: string): void {
		const updatedItems = [...items];
		updatedItems[targetIndex] = newValue;
		items = updatedItems;
	}

	function removeItem(targetIndex: number): void {
		items = items.filter((_, index) => index !== targetIndex);
	}

	function handleKeyDown(keyboardEvent: KeyboardEvent, targetIndex: number): void {
		if (keyboardEvent.key === 'Enter') {
			keyboardEvent.preventDefault();
			addItem();
		}
	}
</script>

<div class="flex flex-col gap-2 {className}">
	<div class="flex items-center justify-between">
		<label for="{name}-list" class="text-xs font-semibold text-ink">
			{label}
		</label>
		<span class="text-[11px] text-ink-mute">
			{items.length} opsi ditambahkan
		</span>
	</div>

	<!-- Hidden inputs for SvelteKit form action -->
	{#each items as itemValue}
		{#if itemValue.trim().length > 0}
			<input type="hidden" {name} value={itemValue.trim()} />
		{/if}
	{/each}

	<!-- Dynamic inputs list -->
	<div id="{name}-list" class="flex flex-col gap-2">
		{#if items.length === 0}
			<div
				class="flex items-center justify-between border border-dashed border-line-soft bg-surface-2/30 p-3 text-xs text-ink-mute"
			>
				<span>Belum ada opsi. Klik tombol tambah untuk memasukkan opsi baru.</span>
				<Button
					type="button"
					variant="outline"
					onclick={addItem}
					class="h-8 px-3 text-xs font-medium"
				>
					<Icon name="add" size={14} class="mr-1" />
					<span>{addButtonLabel}</span>
				</Button>
			</div>
		{:else}
			{#each items as currentItem, itemIndex (itemIndex)}
				<div class="flex items-center gap-2">
					<span
						class="flex h-8 w-8 flex-shrink-0 items-center justify-center border border-line-soft bg-surface-2 font-mono text-xs text-ink-mute"
					>
						{itemIndex + 1}
					</span>

					<input
						type="text"
						value={currentItem}
						oninput={(inputEvent) =>
							updateItem(itemIndex, (inputEvent.target as HTMLInputElement).value)}
						onkeydown={(keyboardEvent) => handleKeyDown(keyboardEvent, itemIndex)}
						{placeholder}
						class="h-8 flex-1 border border-line bg-surface px-3 text-xs text-ink placeholder:text-ink-mute transition-colors focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
					/>

					<button
						type="button"
						onclick={() => removeItem(itemIndex)}
						class="flex h-8 w-8 flex-shrink-0 items-center justify-center border border-line-soft text-ink-mute transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
						title="Hapus opsi ini"
						aria-label="Hapus opsi {itemIndex + 1}"
					>
						<Icon name="delete" size={16} />
					</button>
				</div>
			{/each}

			<div class="flex justify-start pt-1">
				<Button
					type="button"
					variant="outline"
					onclick={addItem}
					class="h-8 px-3 text-xs font-medium"
				>
					<Icon name="add" size={14} class="mr-1" />
					<span>{addButtonLabel}</span>
				</Button>
			</div>
		{/if}
	</div>
</div>

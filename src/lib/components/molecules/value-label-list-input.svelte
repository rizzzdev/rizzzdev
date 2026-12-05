<script lang="ts">
	import { Button, Icon } from '$lib/components/atoms';
	import type {
		ValueLabelItem,
		ValueLabelListInputProperties
	} from './value-label-list-input.types';

	let {
		name,
		label,
		items = $bindable([]),
		valuePlaceholder = 'Nilai (mis. 0,8 dtk, 99.9%)',
		labelPlaceholder = 'Keterangan (mis. Rata-rata waktu checkout)',
		addButtonLabel = 'Tambah Poin',
		class: className = ''
	}: ValueLabelListInputProperties = $props();

	function addItem(): void {
		items = [...items, { value: '', label: '' }];
	}

	function removeItem(targetIndex: number): void {
		items = items.filter((_, itemIndex) => itemIndex !== targetIndex);
	}

	function updateItemValue(targetIndex: number, updatedValue: string): void {
		items = items.map((currentItem, itemIndex) =>
			itemIndex === targetIndex ? { ...currentItem, value: updatedValue } : currentItem
		);
	}

	function updateItemLabel(targetIndex: number, updatedLabel: string): void {
		items = items.map((currentItem, itemIndex) =>
			itemIndex === targetIndex ? { ...currentItem, label: updatedLabel } : currentItem
		);
	}

	function handleKeyDown(keyboardEvent: KeyboardEvent, itemIndex: number): void {
		if (keyboardEvent.key === 'Enter') {
			keyboardEvent.preventDefault();
			if (itemIndex === items.length - 1) {
				addItem();
			}
		}
	}
</script>

<div class="flex flex-col gap-2 {className}">
	<!-- Label Header with Count -->
	<div class="flex items-center justify-between">
		<label for="{name}-list" class="text-xs font-semibold text-ink">
			{label}
		</label>
		{#if items.length > 0}
			<span class="text-[11px] text-ink-mute">
				{items.length} metrik ditambahkan
			</span>
		{/if}
	</div>

	<!-- Hidden form input sending serialized JSON to preserve both value and label -->
	<input
		type="hidden"
		name="{name}_json"
		value={JSON.stringify(
			items.filter((item) => item.value.trim().length > 0 || item.label.trim().length > 0)
		)}
	/>

	<!-- Dynamic inputs list with paired Value + Label -->
	<div id="{name}-list" class="flex flex-col gap-2">
		{#if items.length === 0}
			<div
				class="flex items-center justify-between border border-dashed border-line-soft bg-surface-2/30 p-3 text-xs text-ink-mute"
			>
				<span>Belum ada metrik. Klik tombol tambah untuk memasukkan nilai dan keterangan.</span>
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

					<!-- Nilai Metrik (Value) Input -->
					<input
						type="text"
						value={currentItem.value}
						oninput={(inputEvent) =>
							updateItemValue(itemIndex, (inputEvent.target as HTMLInputElement).value)}
						placeholder={valuePlaceholder}
						title="Nilai / Angka Metrik"
						aria-label="Nilai metrik {itemIndex + 1}"
						class="h-8 w-28 sm:w-36 flex-shrink-0 border border-line bg-surface px-3 font-mono text-xs text-ink placeholder:text-ink-mute transition-colors focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
					/>

					<!-- Keterangan Metrik (Label) Input -->
					<input
						type="text"
						value={currentItem.label}
						oninput={(inputEvent) =>
							updateItemLabel(itemIndex, (inputEvent.target as HTMLInputElement).value)}
						onkeydown={(keyboardEvent) => handleKeyDown(keyboardEvent, itemIndex)}
						placeholder={labelPlaceholder}
						title="Keterangan Metrik"
						aria-label="Keterangan metrik {itemIndex + 1}"
						class="h-8 flex-1 border border-line bg-surface px-3 text-xs text-ink placeholder:text-ink-mute transition-colors focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
					/>

					<button
						type="button"
						onclick={() => removeItem(itemIndex)}
						class="flex h-8 w-8 flex-shrink-0 items-center justify-center border border-line-soft text-ink-mute transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
						title="Hapus metrik ini"
						aria-label="Hapus metrik {itemIndex + 1}"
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

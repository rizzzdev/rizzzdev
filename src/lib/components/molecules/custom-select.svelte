<script lang="ts">
	import { Icon } from '$lib/components/atoms';
	import type { CustomSelectOption } from './custom-select.types';

	interface CustomSelectProperties {
		id?: string;
		name?: string;
		options?: CustomSelectOption[];
		value?: string | string[];
		multiple?: boolean;
		searchable?: boolean;
		placeholder?: string;
		disabled?: boolean;
		required?: boolean;
		ariaLabel?: string;
		hasError?: boolean;
		class?: string;
		onchange?: (selectedValues: string | string[]) => void;
	}

	let {
		id,
		name,
		options = [],
		value = $bindable(''),
		multiple = false,
		searchable = true,
		placeholder = 'Pilih opsi...',
		disabled = false,
		required = false,
		ariaLabel,
		hasError = false,
		class: className = '',
		onchange
	}: CustomSelectProperties = $props();

	let isOpen = $state(false);
	let searchQuery = $state('');
	let containerElement = $state<HTMLDivElement | null>(null);

	// Derived normalized selected values array
	const selectedList = $derived.by<string[]>(() => {
		if (Array.isArray(value)) {
			return value;
		}
		if (typeof value === 'string' && value.trim().length > 0) {
			return [value];
		}
		return [];
	});

	// Derived filtered options based on search query
	const filteredOptions = $derived.by<CustomSelectOption[]>(() => {
		const trimmedQuery = searchQuery.trim().toLowerCase();
		if (!trimmedQuery) {
			return options;
		}
		return options.filter((optionItem) => {
			const labelMatch = optionItem.label.toLowerCase().includes(trimmedQuery);
			const valueMatch = optionItem.value.toLowerCase().includes(trimmedQuery);
			const descriptionMatch = optionItem.description
				? optionItem.description.toLowerCase().includes(trimmedQuery)
				: false;
			const badgeMatch = optionItem.badge
				? optionItem.badge.toLowerCase().includes(trimmedQuery)
				: false;
			return labelMatch || valueMatch || descriptionMatch || badgeMatch;
		});
	});

	// Find label for a single value
	function getOptionLabel(optionValue: string): string {
		const matchedOption = options.find((item) => item.value === optionValue);
		return matchedOption ? matchedOption.label : optionValue;
	}

	function toggleDropdown(): void {
		if (disabled) {
			return;
		}
		isOpen = !isOpen;
		if (isOpen) {
			searchQuery = '';
		}
	}

	function closeDropdown(): void {
		isOpen = false;
		searchQuery = '';
	}

	function selectSingleOption(selectedOptionValue: string): void {
		value = selectedOptionValue;
		if (onchange) {
			onchange(selectedOptionValue);
		}
		closeDropdown();
	}

	function toggleMultipleOption(targetValue: string): void {
		const currentArray = Array.isArray(value) ? [...value] : value ? [value] : [];
		const existingIndex = currentArray.indexOf(targetValue);
		if (existingIndex >= 0) {
			currentArray.splice(existingIndex, 1);
		} else {
			currentArray.push(targetValue);
		}
		value = currentArray;
		if (onchange) {
			onchange(currentArray);
		}
	}

	function removeSelectedItem(targetValue: string, clickEvent: MouseEvent): void {
		clickEvent.stopPropagation();
		if (disabled) {
			return;
		}
		if (multiple) {
			const currentArray = Array.isArray(value) ? [...value] : [];
			const updatedArray = currentArray.filter((item) => item !== targetValue);
			value = updatedArray;
			if (onchange) {
				onchange(updatedArray);
			}
		} else {
			value = '';
			if (onchange) {
				onchange('');
			}
		}
	}

	function selectAllFiltered(): void {
		const allVisibleValues = filteredOptions.map((item) => item.value);
		const currentArray = Array.isArray(value) ? [...value] : [];
		const unionSet = new Set([...currentArray, ...allVisibleValues]);
		const updatedArray = Array.from(unionSet);
		value = updatedArray;
		if (onchange) {
			onchange(updatedArray);
		}
	}

	function clearAllSelections(): void {
		value = multiple ? [] : '';
		if (onchange) {
			onchange(multiple ? [] : '');
		}
	}

	// Handle click outside to close dropdown
	function handleClickOutside(clickEvent: MouseEvent): void {
		if (
			containerElement &&
			!containerElement.contains(clickEvent.target as Node)
		) {
			closeDropdown();
		}
	}

	$effect(() => {
		if (isOpen && typeof document !== 'undefined') {
			document.addEventListener('click', handleClickOutside);
		}
		return () => {
			if (typeof document !== 'undefined') {
				document.removeEventListener('click', handleClickOutside);
			}
		};
	});
</script>

<div
	bind:this={containerElement}
	class="relative w-full text-left {className}"
	aria-label={ariaLabel}
>
	<!-- Hidden Inputs for Native HTML Form Submissions -->
	{#if name}
		{#if multiple}
			{#each selectedList as selectedValueItem (selectedValueItem)}
				<input type="hidden" {name} value={selectedValueItem} />
			{/each}
		{:else}
			<input
				type="hidden"
				{name}
				value={typeof value === 'string' ? value : ''}
				{required}
			/>
		{/if}
	{/if}

	<!-- Trigger Button -->
	<button
		type="button"
		{id}
		onclick={toggleDropdown}
		{disabled}
		class="flex min-h-9 w-full items-center justify-between gap-2 border bg-surface px-3 py-1.5 text-xs text-ink transition-colors hover:border-ink/50 focus:outline-none focus:ring-1 focus:ring-ink disabled:cursor-not-allowed disabled:opacity-50 {hasError
			? 'border-red-500/80 focus:ring-red-500'
			: 'border-line'} {isOpen ? 'border-ink/80 ring-1 ring-ink/30' : ''}"
		aria-expanded={isOpen}
		aria-haspopup="listbox"
	>
		<div class="flex flex-1 flex-wrap items-center gap-1.5 overflow-hidden">
			{#if multiple}
				{#if selectedList.length === 0}
					<span class="text-ink-mute">{placeholder}</span>
				{:else}
					{#each selectedList as selectedOptionValue (selectedOptionValue)}
						<span
							class="inline-flex items-center gap-1 border border-line bg-surface-2 px-2 py-0.5 font-medium text-ink"
						>
							<span class="max-w-[140px] truncate">{getOptionLabel(selectedOptionValue)}</span>
							<span
								role="button"
								tabindex="0"
								onclick={(clickEvent) => removeSelectedItem(selectedOptionValue, clickEvent)}
								onkeydown={(keyboardEvent) => {
									if (keyboardEvent.key === 'Enter' || keyboardEvent.key === ' ') {
										removeSelectedItem(selectedOptionValue, keyboardEvent as unknown as MouseEvent);
									}
								}}
								class="p-0.5 text-ink-mute hover:bg-surface hover:text-ink"
								aria-label="Hapus {getOptionLabel(selectedOptionValue)}"
							>
								<Icon name="close" size={12} />
							</span>
						</span>
					{/each}
				{/if}
			{:else}
				{#if selectedList.length > 0 && selectedList[0]}
					{@const activeLabel = getOptionLabel(selectedList[0])}
					<span class="truncate font-medium text-ink">{activeLabel}</span>
				{:else}
					<span class="text-ink-mute">{placeholder}</span>
				{/if}
			{/if}
		</div>

		<div class="flex items-center gap-1 text-ink-mute">
			{#if selectedList.length > 0 && !disabled}
				<span
					role="button"
					tabindex="0"
					onclick={(clickEvent) => {
						clickEvent.stopPropagation();
						clearAllSelections();
					}}
					onkeydown={(keyboardEvent) => {
						if (keyboardEvent.key === 'Enter' || keyboardEvent.key === ' ') {
							keyboardEvent.stopPropagation();
							clearAllSelections();
						}
					}}
					class="p-0.5 hover:text-ink"
					title="Kosongkan pilihan"
				>
					<Icon name="close" size={14} />
				</span>
			{/if}
			<Icon
				name="expand_more"
				size={16}
				class="transition-transform duration-150 {isOpen ? 'rotate-180 text-ink' : ''}"
			/>
		</div>
	</button>

	<!-- Dropdown Menu Window -->
	{#if isOpen}
		<div
			class="card absolute z-50 mt-1 max-h-72 w-full min-w-[220px] overflow-hidden border border-line bg-surface shadow-2xl backdrop-blur-md"
			role="listbox"
		>
			<!-- Search Bar -->
			{#if searchable}
				<div class="border-b border-line p-2">
					<div
						class="flex items-center gap-2 border border-line-soft bg-surface-2 px-2.5 py-1.5 focus-within:border-ink"
					>
						<Icon name="search" size={14} class="text-ink-mute" />
						<input
							type="text"
							bind:value={searchQuery}
							placeholder="Cari opsi..."
							class="w-full bg-transparent text-xs text-ink placeholder:text-ink-mute focus:outline-none"
							onclick={(clickEvent) => clickEvent.stopPropagation()}
						/>
						{#if searchQuery}
							<button
								type="button"
								onclick={() => (searchQuery = '')}
								class="p-0.5 text-ink-mute hover:text-ink"
							>
								<Icon name="close" size={12} />
							</button>
						{/if}
					</div>
				</div>
			{/if}

			<!-- Multi-select Helper Actions -->
			{#if multiple && options.length > 0}
				<div class="flex items-center justify-between border-b border-line/60 bg-surface-2/40 px-3 py-1.5 text-[11px]">
					<span class="text-ink-mute">
						{selectedList.length} dipilih
					</span>
					<div class="flex items-center gap-2">
						<button
							type="button"
							onclick={selectAllFiltered}
							class="font-medium text-ink hover:underline"
						>
							Pilih Semua
						</button>
						<span class="text-ink-mute">·</span>
						<button
							type="button"
							onclick={clearAllSelections}
							class="font-medium text-ink-mute hover:text-ink hover:underline"
						>
							Hapus Semua
						</button>
					</div>
				</div>
			{/if}

			<!-- Options List -->
			<div class="max-h-52 overflow-y-auto p-1">
				{#if filteredOptions.length === 0}
					<div class="p-3 text-center text-xs text-ink-mute">
						Tidak ada opsi yang sesuai.
					</div>
				{:else}
					{#each filteredOptions as optionItem (optionItem.value)}
						{@const isSelected = selectedList.includes(optionItem.value)}
						<button
							type="button"
							onclick={() => {
								if (multiple) {
									toggleMultipleOption(optionItem.value);
								} else {
									selectSingleOption(optionItem.value);
								}
							}}
							class="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-surface-2 hover:text-ink {isSelected
								? 'bg-surface-2 font-semibold text-ink'
								: 'text-ink-mute'}"
							role="option"
							aria-selected={isSelected}
						>
							<div class="flex items-center gap-2 overflow-hidden">
								{#if multiple}
									<div
										class="flex size-4 flex-shrink-0 items-center justify-center border transition-colors {isSelected
											? 'border-ink bg-ink text-base'
											: 'border-line bg-surface'}"
									>
										{#if isSelected}
											<Icon name="check" size={12} />
										{/if}
									</div>
								{/if}
								<div class="flex flex-col overflow-hidden">
									<span class="truncate text-ink">{optionItem.label}</span>
									{#if optionItem.description}
										<span class="truncate text-[10px] text-ink-mute">
											{optionItem.description}
										</span>
									{/if}
								</div>
							</div>

							<div class="flex items-center gap-1.5">
								{#if optionItem.badge}
									<span
										class="border border-line-soft bg-surface px-1.5 py-0.2 font-mono text-[9px] uppercase tracking-wider text-ink-mute"
									>
										{optionItem.badge}
									</span>
								{/if}
								{#if !multiple && isSelected}
									<Icon name="check" size={14} class="text-ink" />
								{/if}
							</div>
						</button>
					{/each}
				{/if}
			</div>
		</div>
	{/if}
</div>

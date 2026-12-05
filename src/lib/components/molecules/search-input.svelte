<script lang="ts">
	import { Icon } from '$lib/components/atoms';

	interface SearchInputProperties {
		value?: string;
		placeholder?: string;
		class?: string;
		oninput?: (event: Event) => void;
		onsearch?: (searchQuery: string) => void;
	}

	let {
		value = $bindable(''),
		placeholder = 'Cari data...',
		class: className = '',
		oninput,
		onsearch
	}: SearchInputProperties = $props();

	function handleClear(): void {
		value = '';
		if (onsearch) {
			onsearch('');
		}
	}

	function handleKeyDown(event: KeyboardEvent): void {
		if (event.key === 'Enter' && onsearch) {
			event.preventDefault();
			onsearch(value);
		}
	}
</script>

<div class="relative flex w-full items-center {className}">
	<span class="text-muted-foreground pointer-events-none absolute left-3 flex items-center">
		<Icon name="search" size={16} />
	</span>
	<input
		type="search"
		bind:value
		{placeholder}
		{oninput}
		onkeydown={handleKeyDown}
		class="field border-border text-foreground placeholder:text-muted-foreground focus:ring-accent w-full border bg-transparent py-2 pr-9 pl-9 text-sm transition-colors focus:ring-1 focus:outline-none"
	/>
	{#if value.length > 0}
		<button
			type="button"
			onclick={handleClear}
			aria-label="Bersihkan pencarian"
			class="text-muted-foreground hover:text-foreground absolute right-2.5 flex items-center"
		>
			<Icon name="close" size={16} />
		</button>
	{/if}
</div>

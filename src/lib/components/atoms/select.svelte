<script lang="ts">
	import type { Snippet } from 'svelte';

	interface SelectOption {
		value: string;
		label: string;
	}

	interface SelectProperties {
		id?: string;
		name?: string;
		value?: string;
		options?: SelectOption[];
		disabled?: boolean;
		required?: boolean;
		ariaLabel?: string;
		hasError?: boolean;
		class?: string;
		onchange?: (event: Event) => void;
		children?: Snippet;
	}

	let {
		id,
		name,
		value = $bindable(''),
		options = [],
		disabled = false,
		required = false,
		ariaLabel,
		hasError = false,
		class: className = '',
		onchange,
		children
	}: SelectProperties = $props();
</script>

<select
	{id}
	{name}
	bind:value
	{disabled}
	{required}
	aria-label={ariaLabel}
	aria-invalid={hasError ? 'true' : undefined}
	{onchange}
	class="field text-ink focus:ring-ink w-full border border-line bg-surface px-3 py-2 text-xs transition-colors focus:ring-1 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 {hasError
		? 'border-red-500 focus:ring-red-500'
		: 'border-line'} {className}"
>
	{#if children}
		{@render children()}
	{:else}
		{#each options as optionItem (optionItem.value)}
			<option value={optionItem.value} class="text-ink bg-surface">
				{optionItem.label}
			</option>
		{/each}
	{/if}
</select>

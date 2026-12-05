<script lang="ts">
	interface InputProperties {
		id?: string;
		name?: string;
		type?: 'text' | 'email' | 'password' | 'number' | 'search' | 'url' | 'date';
		value?: string | number;
		placeholder?: string;
		disabled?: boolean;
		required?: boolean;
		readOnly?: boolean;
		autocomplete?: import('svelte/elements').HTMLInputAttributes['autocomplete'];
		ariaLabel?: string;
		hasError?: boolean;
		class?: string;
		oninput?: (event: Event) => void;
		onchange?: (event: Event) => void;
	}

	let {
		id,
		name,
		type = 'text',
		value = $bindable(''),
		placeholder = '',
		disabled = false,
		required = false,
		readOnly = false,
		autocomplete,
		ariaLabel,
		hasError = false,
		class: className = '',
		oninput,
		onchange
	}: InputProperties = $props();
</script>

<input
	{id}
	{name}
	{type}
	bind:value
	{placeholder}
	{disabled}
	{required}
	readonly={readOnly}
	{autocomplete}
	aria-label={ariaLabel}
	aria-invalid={hasError ? 'true' : undefined}
	{oninput}
	{onchange}
	class="field text-foreground placeholder:text-muted-foreground focus:ring-accent w-full border bg-transparent px-3 py-2 text-sm transition-colors focus:ring-1 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 {hasError
		? 'border-destructive focus:ring-destructive'
		: 'border-border'} {className}"
/>

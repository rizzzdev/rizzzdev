<script lang="ts">
	interface TextareaProperties {
		id?: string;
		name?: string;
		value?: string;
		rows?: number;
		placeholder?: string;
		disabled?: boolean;
		required?: boolean;
		readOnly?: boolean;
		ariaLabel?: string;
		hasError?: boolean;
		class?: string;
		oninput?: (event: Event) => void;
		onchange?: (event: Event) => void;
	}

	let {
		id,
		name,
		value = $bindable(''),
		rows = 4,
		placeholder = '',
		disabled = false,
		required = false,
		readOnly = false,
		ariaLabel,
		hasError = false,
		class: className = '',
		oninput,
		onchange
	}: TextareaProperties = $props();
</script>

<textarea
	{id}
	{name}
	bind:value
	{rows}
	{placeholder}
	{disabled}
	{required}
	readonly={readOnly}
	aria-label={ariaLabel}
	aria-invalid={hasError ? 'true' : undefined}
	{oninput}
	{onchange}
	class="field text-foreground placeholder:text-muted-foreground focus:ring-accent w-full resize-y border bg-transparent px-3 py-2 text-sm transition-colors focus:ring-1 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 {hasError
		? 'border-destructive focus:ring-destructive'
		: 'border-border'} {className}"></textarea>

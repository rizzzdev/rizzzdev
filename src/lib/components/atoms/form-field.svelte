<script lang="ts">
	let {
		id,
		label,
		name,
		type = 'text',
		textarea = false,
		placeholder,
		required = false,
		autocomplete,
		error,
		value = $bindable(''),
		children
	}: {
		id: string;
		label: string;
		name: string;
		type?: 'text' | 'email';
		textarea?: boolean;
		placeholder?: string;
		required?: boolean;
		autocomplete?: 'name' | 'email';
		error?: string;
		value?: string;
		children?: import('svelte').Snippet;
	} = $props();
</script>

<div class="flex flex-col gap-2">
	<label for={id} class="label-micro">
		{label}
	</label>
	{#if children}
		{@render children()}
	{:else if textarea}
		<textarea
			{id}
			{name}
			{placeholder}
			{required}
			bind:value
			class="field min-h-32 resize-y"
			aria-invalid={error ? 'true' : undefined}></textarea>
	{:else}
		<input
			{id}
			{name}
			{type}
			{placeholder}
			{required}
			{autocomplete}
			bind:value
			class="field"
			aria-invalid={error ? 'true' : undefined}
		/>
	{/if}
	{#if error}
		<p class="font-mono text-micro font-semibold text-ink" role="alert">✕ {error}</p>
	{/if}
</div>

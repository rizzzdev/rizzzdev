<script lang="ts">
	import { nextUniqueId } from './unique-id';

	let {
		label,
		value = $bindable(''),
		textarea = false,
		placeholder,
		rows = 3,
		type = 'text',
		error,
		class: wrapperClass = ''
	}: {
		label: string;
		value?: string;
		textarea?: boolean;
		placeholder?: string;
		rows?: number;
		type?: string;
		/** Pesan error validasi per-field — dirender di bawah input. */
		error?: string;
		class?: string;
	} = $props();

	// id unik per-instance agar label/input tetap berasosiasi (counter module-scope)
	const inputId = nextUniqueId('admin-field');
</script>

<div class="flex flex-col gap-2 {wrapperClass}">
	<label for={inputId} class="label-micro">
		{label}
	</label>
	{#if textarea}
		<textarea
			id={inputId}
			{placeholder}
			{rows}
			bind:value
			class="field resize-y"
			aria-invalid={error ? 'true' : undefined}></textarea>
	{:else}
		<input
			id={inputId}
			{placeholder}
			{type}
			bind:value
			class="field"
			aria-invalid={error ? 'true' : undefined}
		/>
	{/if}
	{#if error}
		<p class="font-mono text-micro font-semibold text-ink" role="alert">✕ {error}</p>
	{/if}
</div>

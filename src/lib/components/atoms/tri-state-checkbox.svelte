<script lang="ts">
	interface TriStateCheckboxProperties {
		checked?: boolean;
		indeterminate?: boolean;
		disabled?: boolean;
		ariaLabel?: string;
		title?: string;
		onchange?: (checked: boolean) => void;
		class?: string;
	}

	let {
		checked = false,
		indeterminate = false,
		disabled = false,
		ariaLabel = 'Pilih item',
		title,
		onchange,
		class: className = ''
	}: TriStateCheckboxProperties = $props();

	let inputElement = $state<HTMLInputElement | null>(null);

	$effect(() => {
		if (inputElement) {
			inputElement.indeterminate = indeterminate && !checked;
		}
	});

	const visualState = $derived<'checked' | 'indeterminate' | 'unchecked'>(
		checked ? 'checked' : indeterminate ? 'indeterminate' : 'unchecked'
	);

	function handleChange(changeEvent: Event): void {
		const target = changeEvent.currentTarget as HTMLInputElement;
		onchange?.(target.checked);
	}
</script>

<label
	class="relative inline-flex size-4 shrink-0 items-center justify-center select-none {disabled
		? 'cursor-not-allowed opacity-50'
		: 'cursor-pointer'} {className}"
	{title}
>
	<input
		bind:this={inputElement}
		type="checkbox"
		{checked}
		{disabled}
		aria-label={ariaLabel}
		aria-checked={visualState === 'indeterminate' ? 'mixed' : visualState === 'checked'}
		onchange={handleChange}
		class="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
	/>
	<span
		aria-hidden="true"
		class="flex size-4 items-center justify-center border transition-all duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-base {visualState ===
		'unchecked'
			? 'border-line-soft bg-surface hover:border-ink peer-hover:border-ink'
			: 'border-ink bg-ink text-base'}"
	>
		{#if visualState === 'checked'}
			<svg
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				stroke-width="2.25"
				stroke-linecap="square"
				stroke-linejoin="miter"
				class="size-3"
			>
				<polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
			</svg>
		{:else if visualState === 'indeterminate'}
			<svg
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				stroke-width="2.25"
				stroke-linecap="square"
				class="size-3"
			>
				<line x1="3.5" y1="8" x2="12.5" y2="8" />
			</svg>
		{/if}
	</span>
</label>

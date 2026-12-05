<script lang="ts">
	import { Eyebrow } from '$lib/components';

	let {
		eyebrow,
		compact = false,
		level = 'h2',
		class: className = '',
		children
	}: {
		eyebrow: string;
		compact?: boolean;
		level?: 'h2' | 'h3';
		class?: string;
		children?: import('svelte').Snippet;
	} = $props();
</script>

<header class={className}>
	<Eyebrow>{eyebrow}</Eyebrow>
	<svelte:element this={level} class="section-title {compact ? 'text-compact' : ''}">
		{@render children?.()}
	</svelte:element>
</header>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Icon } from '$lib/components/atoms';

	interface EmptyStateProperties {
		iconName?: string;
		title: string;
		description: string;
		class?: string;
		action?: Snippet;
	}

	let {
		iconName = 'inbox',
		title,
		description,
		class: className = '',
		action
	}: EmptyStateProperties = $props();
</script>

<div
	class="border-border/80 flex flex-col items-center justify-center border border-dashed bg-surface/40 px-6 py-12 text-center {className}"
>
	<div
		class="text-muted-foreground mb-3 flex h-12 w-12 items-center justify-center bg-white/5"
	>
		<Icon name={iconName} size={24} />
	</div>
	<h3 class="text-foreground font-semibold text-base">{title}</h3>
	<p class="text-muted-foreground mt-1 max-w-sm text-sm">{description}</p>
	{#if action}
		<div class="mt-4">
			{@render action()}
		</div>
	{/if}
</div>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface CollapseSectionProps {
		title: string;
		children: Snippet;
	}

	let { title, children }: CollapseSectionProps = $props();

	let isCollapsed = $state(false);
</script>

<section>
	<div class="flex items-center justify-between gap-4">
		<h2 class="font-mono text-micro font-semibold tracking-label text-ink-soft uppercase">
			{title}
		</h2>
		<button
			type="button"
			class="collapse-toggle"
			aria-expanded={!isCollapsed}
			aria-label={isCollapsed ? 'Expand section' : 'Collapse section'}
			onclick={() => (isCollapsed = !isCollapsed)}
		>
			{isCollapsed ? '+' : '−'}
		</button>
	</div>
	<div class:collapsed={isCollapsed} data-collapse-body>
		{@render children()}
	</div>
</section>

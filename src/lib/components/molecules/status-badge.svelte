<script lang="ts">
	let { children }: { children?: import('svelte').Snippet } = $props();
</script>

<span
	class="inline-flex items-center gap-3 border border-line-soft px-4 py-2 font-mono text-xs font-medium tracking-mono text-ink-soft uppercase"
>
	<span class="pulse-dot" aria-hidden="true"></span>
	{@render children?.()}
</span>

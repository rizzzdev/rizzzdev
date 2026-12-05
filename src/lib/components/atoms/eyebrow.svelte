<script lang="ts">
	let { children, class: className = '' }: { children?: import('svelte').Snippet; class?: string } =
		$props();
</script>

<span class="eyebrow {className}">{@render children?.()}</span>

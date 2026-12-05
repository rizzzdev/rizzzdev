<script lang="ts">
	let {
		pill = false,
		variant = 'default',
		class: className = '',
		children
	}: {
		pill?: boolean;
		variant?: 'default' | 'outline' | 'secondary' | string;
		class?: string;
		children?: import('svelte').Snippet;
	} = $props();
</script>

<span
	class="badge {pill ? 'badge-pill' : ''} {variant === 'outline'
		? 'badge-outline border-border border'
		: ''} {className}"
>
	{@render children?.()}
</span>

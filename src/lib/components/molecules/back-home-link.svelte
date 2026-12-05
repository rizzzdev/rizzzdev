<script lang="ts">
	import { resolve } from '$app/paths';

	let { label, href }: { label: string; href: string } = $props();
</script>

<a
	href={resolve(href)}
	class="mb-12 inline-flex items-center gap-2 font-mono text-meta font-semibold tracking-mono text-ink-soft uppercase transition-all duration-300 hover:gap-3 hover:text-ink"
>
	{label}
</a>

<script lang="ts">
	import { resolve } from '$app/paths';

	let { label, href }: { label: string; href: string } = $props();
</script>

<a
	href={resolve(href)}
	class="mb-6 inline-flex min-h-11 items-center gap-2 py-2 font-mono text-meta font-semibold tracking-mono text-ink-soft uppercase transition-all duration-300 hover:gap-3 hover:text-ink sm:mb-8 lg:mb-12"
>
	{label}
</a>

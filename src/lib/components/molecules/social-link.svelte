<script lang="ts">
	import { Icon } from '$lib/components';
	import type { IconName } from '$lib/components';

	let { label, href, icon }: { label: string; href: string; icon: IconName } = $props();

	const external = $derived(href.startsWith('http'));
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- Komponen link sosial:
	 semua href eksternal (http/mailto) — resolve() tidak berlaku. -->
<a
	{href}
	target={external ? '_blank' : undefined}
	rel={external ? 'noopener' : undefined}
	class="flex items-center justify-between gap-4 border-b border-line px-1 py-4 font-mono text-caption font-semibold tracking-mono-sm text-ink-soft uppercase transition-all duration-300 first:border-t hover:pl-4 hover:text-ink"
>
	<span>{label}</span>
	<Icon
		name={icon}
		size={20}
		class="text-ink-faint transition-colors duration-300 group-hover:text-ink"
	/>
</a>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

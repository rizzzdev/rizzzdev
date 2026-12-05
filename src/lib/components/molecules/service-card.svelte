<script lang="ts">
	import { resolve } from '$app/paths';
	import { Icon, Thumb } from '$lib/components';
	import { hrefFor } from '$lib/features/cms';
	import type { Service } from '$lib/data';

	let { service, delay = 0 }: { service: Service; delay?: number } = $props();

	const detailHref = $derived(resolve(hrefFor(service)));
</script>

<article
	class="service-card card-lift group card relative flex min-h-80 flex-col gap-6 p-8"
	data-reveal
	data-reveal-delay={delay}
>
	<a
		class="absolute inset-0 z-10"
		href={detailHref}
		aria-label={`View service details: ${service.title}`}
	></a>
	<div class="flex items-start justify-between">
		<span class="outline-num font-mono text-outline" aria-hidden="true">{service.num}</span>
		<Icon
			name="arrow-up-right"
			size={24}
			class="text-ink-faint transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-ink"
		/>
	</div>
	{#if service.thumbnail}
		<div class="aspect-art overflow-hidden">
			<Thumb path={service.thumbnail} title={service.title} meta={service.num} />
		</div>
	{/if}
	<h3 class="font-serif text-lead">{service.title}</h3>
	<p class="mt-auto text-note text-ink-mute">{service.blurb}</p>
	<div class="flex flex-wrap gap-2">
		{#each service.tags as tag (tag)}<span class="badge">{tag}</span>{/each}
	</div>
</article>

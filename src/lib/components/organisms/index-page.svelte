<script lang="ts">
	import { Eyebrow, BackHomeLink, RelatedCard } from '$lib/components';
	import { content, hrefFor, langHref, subFor, badgeFor } from '$lib/features/cms';
	import { resolvePrimaryThumbnail, type DetailItem } from '$lib/data';

	let {
		eyebrow,
		heading,
		emphasis,
		tagline,
		groups
	}: {
		eyebrow: string;
		heading: string;
		emphasis?: string;
		tagline: string;
		groups: { title: string; items: DetailItem[] }[];
	} = $props();
</script>

<div class="min-h-svh pt-34 pb-24">
	<div class="container-lux">
		<BackHomeLink href={langHref('/')} label={content.ui.indexBackHome} />

		<header class="max-w-3xl">
			<Eyebrow>{eyebrow}</Eyebrow>
			<h1 class="mt-4 font-serif text-detail tracking-title">
				{heading}
				{#if emphasis}<em>{emphasis}</em>{/if}.
			</h1>
			<p class="mt-6 max-w-xl text-body text-ink-mute lg:max-w-2xl">{tagline}</p>
		</header>

		{#each groups as group (group.title)}
			<section class="mt-16 first:mt-8">
				<h2 class="mb-6 font-serif text-list">{group.title}</h2>
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
					{#each group.items as item (item.slug)}
						<RelatedCard
							href={hrefFor(item)}
							title={item.title}
							sub={subFor(item)}
							badge={badgeFor(item)}
							year={'year' in item ? item.year : undefined}
							thumbnail={resolvePrimaryThumbnail(item)}
						/>
					{/each}
				</div>
			</section>
		{/each}
	</div>
</div>

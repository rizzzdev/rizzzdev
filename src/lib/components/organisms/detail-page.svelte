<script lang="ts">
	import {
		Badge,
		Eyebrow,
		Icon,
		BackHomeLink,
		DetailCta,
		FeatureRow,
		JsonLd,
		RelatedCard,
		ResultRow,
		StackChips,
		Thumb
	} from '$lib/components';
	import {
		content,
		findBySlug,
		hrefFor,
		langHref,
		subFor,
		numFor,
		badgeFor,
		postCategoryName,
		projectCategoryName
	} from '$lib/features/cms';
	import { jsonLdString } from '$lib/data';
	import type { DetailItem, Post, Project, Service } from '$lib/data';

	// kelas panel info kanan/kiri — dipakai 4 kali di halaman ini
	const panelCardClass = 'card flex flex-col gap-6 p-8';

	let { item }: { item: DetailItem } = $props();

	const post = $derived('body' in item ? (item as Post) : null);
	const service = $derived(post ? null : 'num' in item ? (item as Service) : null);
	const project = $derived(post || service ? null : (item as Project));

	const eyebrow = $derived(
		service
			? `${service.num} — ${content.ui.detailEyebrowService}`
			: project
				? `${content.ui.detailEyebrowCase} — ${projectCategoryName(project.category)}`
				: content.ui.detailEyebrowBlog
	);
	const tagline = $derived(service?.tagline ?? project?.summary ?? '');
	const paragraphs = $derived(post ? post.body : service ? service.intro : []);
	const problem = $derived(project?.problem ?? '');
	const solution = $derived(project?.solution ?? []);
	const kpis = $derived(project?.kpis ?? []);
	const sectionTitle = $derived(
		service ? content.ui.detailWhatsIncluded : project ? content.ui.detailKeyHighlights : ''
	);
	const features = $derived(service?.features ?? project?.features ?? []);

	const related = $derived(
		item.related.map((slug) => findBySlug(slug)).filter((r): r is DetailItem => Boolean(r))
	);

	const crumbLabel = $derived(
		service
			? content.ui.metaServicesTitle
			: project
				? content.ui.metaWorkTitle
				: content.ui.metaBlogTitle
	);
	const breadcrumbJsonLd = $derived(
		jsonLdString({
			'@context': 'https://schema.org',
			'@type': 'BreadcrumbList',
			itemListElement: [
				{ '@type': 'ListItem', position: 1, name: 'Home', item: content.site.domain },
				{
					'@type': 'ListItem',
					position: 2,
					name: crumbLabel,
					item: `${content.site.domain}${hrefFor(item)}`
				},
				{ '@type': 'ListItem', position: 3, name: item.title }
			]
		})
	);
</script>

<svelte:head>
	<JsonLd data={breadcrumbJsonLd} />
</svelte:head>

<div class="min-h-svh pt-34 pb-24">
	<div class="container-lux">
		<BackHomeLink href={langHref('/')} label={content.ui.detailBackHome} />

		<header class="max-w-3xl">
			<Eyebrow>{eyebrow}</Eyebrow>
			<h1 class="mt-4 font-serif text-detail tracking-title">{item.title}</h1>

			{#if item.thumbnail}
				<div class="aspect-art mt-8 max-w-2xl overflow-hidden">
					<Thumb path={item.thumbnail} title={item.title} meta={badgeFor(item)} />
				</div>
			{/if}

			{#if tagline}
				<p class="mt-6 max-w-xl text-body text-ink-mute">{tagline}</p>
			{/if}

			<div class="mt-8 flex flex-wrap gap-3">
				{#if project}
					<Badge>{project.year}</Badge>
					<Badge>{projectCategoryName(project.category)}</Badge>
				{:else if post}
					<Badge>{post.date}</Badge>
					<Badge>{postCategoryName(post.category)}</Badge>
				{/if}
			</div>

			{#if project && (project.links.demo || project.links.github)}
				<div class="mt-6 flex flex-wrap gap-6">
					{#if project.links.demo}
						<a
							href={project.links.demo}
							rel="external"
							class="inline-flex items-center gap-2 font-mono text-meta font-semibold tracking-mono-sm text-ink-soft uppercase transition-colors duration-300 hover:text-ink"
						>
							<span>{content.ui.detailLiveDemo}</span>
							<Icon name="arrow-up-right" size={14} />
						</a>
					{/if}
					{#if project.links.github}
						<a
							href={project.links.github}
							rel="external"
							class="inline-flex items-center gap-2 font-mono text-meta font-semibold tracking-mono-sm text-ink-soft uppercase transition-colors duration-300 hover:text-ink"
						>
							<span>{content.ui.detailGithub}</span>
							<Icon name="arrow-up-right" size={14} />
						</a>
					{/if}
				</div>
			{/if}
		</header>

		<div class="mt-16 flex max-w-3xl flex-col gap-6">
			{#each paragraphs as paragraph, index (index)}
				{#if paragraph.startsWith('## ')}
					<h2 class="mt-8 font-serif text-lead">{paragraph.slice(3)}</h2>
				{:else}
					<p class="text-ink-mute">{paragraph}</p>
				{/if}
			{/each}

			{#if post?.faq?.length}
				<section class="mt-8 flex flex-col gap-6">
					<h2 class="font-serif text-lead">{content.ui.detailFaq}</h2>
					{#each post.faq as faq, index (index)}
						<div class="card p-6">
							<h3 class="group-title">
								{faq.q}
							</h3>
							<p class="mt-2 text-ink-mute">{faq.a}</p>
						</div>
					{/each}
				</section>
			{/if}
		</div>

		{#if project}
			<div class="mt-16 flex max-w-3xl flex-col gap-6">
				<section class="card p-8">
					<h3 class="card-title">{content.ui.detailProblem}</h3>
					<p class="mt-4 text-ink-mute">{problem}</p>
				</section>
				<section class="card p-8">
					<h3 class="card-title">{content.ui.detailSolution}</h3>
					<div class="mt-4 flex flex-col gap-4">
						{#each solution as paragraph, index (index)}
							<p class="text-ink-mute">{paragraph}</p>
						{/each}
					</div>
				</section>
			</div>
		{/if}

		{#if sectionTitle}
			<h2 class="mt-16 font-serif text-lead">{sectionTitle}</h2>
			<div class="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2">
				{#each features as feature, index (index)}
					<FeatureRow num={feature.value} text={feature.label} />
				{/each}
			</div>
		{/if}

		{#if service}
			<div class="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-2">
				<section class={panelCardClass}>
					<h3 class="card-title">{content.ui.detailDeliverables}</h3>
					<StackChips items={service.deliverables} />
					<h3 class="card-title mt-2">{content.ui.detailStack}</h3>
					<StackChips items={service.stack} />
				</section>
				<aside class={panelCardClass}>
					<h3 class="card-title">{content.ui.detailOutcomes}</h3>
					<div>
						{#each service.outcomes as outcome, index (index)}
							<ResultRow value={outcome.value} label={outcome.label} />
						{/each}
					</div>
				</aside>
			</div>
		{:else if project}
			<div class="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-2">
				<section class={panelCardClass}>
					<h3 class="card-title">{content.ui.detailStack}</h3>
					<StackChips items={project.stack} />
				</section>
				<aside class={panelCardClass}>
					<h3 class="card-title">{content.ui.detailKpis}</h3>
					<div>
						{#each kpis as kpi, index (index)}
							<ResultRow value={kpi.value} label={kpi.label} />
						{/each}
					</div>
				</aside>
			</div>
		{/if}

		<DetailCta />

		{#if related.length > 0}
			<section class="mt-24">
				<h3 class="mb-8 font-serif text-lead">{content.ui.detailRelated}</h3>
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
					{#each related as relatedItem, index (relatedItem.slug)}
						<RelatedCard
							href={hrefFor(relatedItem)}
							title={relatedItem.title}
							sub={subFor(relatedItem)}
							num={numFor(relatedItem, index)}
							thumbnail={relatedItem.thumbnail}
						/>
					{/each}
				</div>
			</section>
		{/if}
	</div>
</div>

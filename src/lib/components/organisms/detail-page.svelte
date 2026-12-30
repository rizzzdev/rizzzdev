<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		Badge,
		Eyebrow,
		Icon,
		BackHomeLink,
		DetailCta,
		DocumentationCarousel,
		FeatureRow,
		JsonLd,
		MarkdownArticle,
		RelatedCard,
		ResultRow,
		StackChips,
		Thumb
	} from '$lib/components';
	import {
		content,
		findBySlug,
		hrefFor,
		lang,
		langHref,
		subFor,
		numFor,
		badgeFor,
		postCategoryName,
		projectCategoryName
	} from '$lib/features/cms';
	import {
		buildBreadcrumbSchema,
		estimateReadingMinutes,
		extractBlogOutline,
		findAdjacentPosts
	} from '$lib/features/blog';
	import { splitParagraphs } from '$lib/features/portfolio';
	import { formatDisplayDate, jsonLdString, resolvePrimaryThumbnail } from '$lib/data';
	import type { DetailItem, Post, Project, Service } from '$lib/data';

	// kelas panel info kanan/kiri — dipakai berulang di halaman ini
	const panelCardClass = 'card flex flex-col gap-5 p-5 sm:gap-6 sm:p-6 lg:p-8';

	let { item }: { item: DetailItem } = $props();

	const post = $derived('body' in item ? (item as Post) : null);
	const formattedPostDate = $derived(post ? formatDisplayDate(post.date, lang.value) : '');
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
	const taglineParagraphs = $derived(splitParagraphs(tagline));
	const paragraphs = $derived(post ? post.body : service ? service.intro : []);
	const problem = $derived(project?.problem ?? '');
	const problemParagraphs = $derived(splitParagraphs(problem));
	const solution = $derived(project?.solution ?? []);
	const kpis = $derived(project?.kpis ?? []);
	const galleryItems = $derived(project?.gallery ?? service?.gallery ?? []);
	const headerThumbnail = $derived(resolvePrimaryThumbnail(item));
	const showHeroVisualColumn = $derived(Boolean(headerThumbnail) || Boolean(project));
	const snapshotKpis = $derived(kpis.slice(0, 2));
	const snapshotStack = $derived(project?.stack.slice(0, 6) ?? []);
	const sectionTitle = $derived(
		service ? content.ui.detailWhatsIncluded : project ? content.ui.detailKeyHighlights : ''
	);
	const features = $derived(service?.features ?? project?.features ?? []);

	const related = $derived(
		item.related.map((slug) => findBySlug(slug)).filter((r): r is DetailItem => Boolean(r))
	);

	const relatedGridClass = $derived(
		related.length === 1
			? 'grid-cols-1'
			: related.length === 2
				? 'grid-cols-1 md:grid-cols-2'
				: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
	);

	const featuresGridClass = $derived(
		service
			? 'mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
			: 'mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'
	);

	const blogOutline = $derived(post ? extractBlogOutline(post.body) : []);

	const blogReadingMinutes = $derived(post ? estimateReadingMinutes(post.body) : 0);
	const adjacentArticles = $derived(post ? findAdjacentPosts(content.posts, post.slug) : null);

	let hasCopiedArticleLink = $state(false);

	async function copyArticleLink(): Promise<void> {
		if (typeof window === 'undefined' || !navigator.clipboard) {
			return;
		}
		try {
			await navigator.clipboard.writeText(window.location.href);
			hasCopiedArticleLink = true;
			setTimeout(() => {
				hasCopiedArticleLink = false;
			}, 2000);
		} catch {
			// clipboard unavailable
		}
	}

	const crumbLabel = $derived(
		service
			? content.ui.metaServicesTitle
			: project
				? content.ui.metaWorkTitle
				: content.ui.metaBlogTitle
	);
	const crumbIndexPath = $derived(
		service ? langHref('/services') : project ? langHref('/projects') : langHref('/blog')
	);
	const breadcrumbJsonLd = $derived(
		jsonLdString(
			buildBreadcrumbSchema({
				domain: content.site.domain,
				indexLabel: crumbLabel,
				indexPath: crumbIndexPath,
				detailTitle: item.title,
				detailPath: hrefFor(item)
			})
		)
	);
</script>

<svelte:head>
	<JsonLd data={breadcrumbJsonLd} />
</svelte:head>

<div class="min-h-svh pt-24 pb-16 sm:pt-28 lg:pt-34 lg:pb-24">
	<div class="container-lux">
		<BackHomeLink href={langHref('/')} label={content.ui.detailBackHome} />

		<header
			class={showHeroVisualColumn
				? 'grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:items-start lg:gap-x-12 lg:gap-y-0'
				: 'max-w-3xl'}
		>
			<div class={showHeroVisualColumn ? 'lg:col-span-7' : ''}>
				<Eyebrow>{eyebrow}</Eyebrow>
				<h1 class="mt-4 font-serif text-detail tracking-title">{item.title}</h1>

				{#if taglineParagraphs.length > 0}
					<div class="mt-6 flex max-w-[65ch] flex-col gap-4 sm:gap-5">
						{#each taglineParagraphs as paragraph, index (index)}
							<p class="leading-[1.65] text-base text-ink-soft sm:text-body">{paragraph}</p>
						{/each}
					</div>
				{/if}

				<div class="mt-8 flex flex-wrap gap-3">
					{#if project}
						<Badge>{project.year}</Badge>
						<Badge>{projectCategoryName(project.category)}</Badge>
					{:else if post}
						<Badge>{formattedPostDate}</Badge>
						<Badge>{postCategoryName(post.category)}</Badge>
					{/if}
				</div>

				{#if project && (project.links.demo || project.links.github)}
					<div class="mt-5 flex flex-wrap gap-x-6 gap-y-2">
						{#if project.links.demo}
							<a
								href={project.links.demo}
								rel="external"
								class="inline-flex min-h-11 items-center gap-2 py-2 font-mono text-meta font-semibold tracking-mono-sm text-ink-soft uppercase transition-colors duration-300 hover:text-ink"
							>
								<span>{content.ui.detailLiveDemo}</span>
								<Icon name="arrow-up-right" size={14} />
							</a>
						{/if}
						{#if project.links.github}
							<a
								href={project.links.github}
								rel="external"
								class="inline-flex min-h-11 items-center gap-2 py-2 font-mono text-meta font-semibold tracking-mono-sm text-ink-soft uppercase transition-colors duration-300 hover:text-ink"
							>
								<span>{content.ui.detailGithub}</span>
								<Icon name="arrow-up-right" size={14} />
							</a>
						{/if}
					</div>
				{/if}
			</div>

			{#if headerThumbnail}
				<div class="aspect-art overflow-hidden border border-line bg-art-bg lg:col-span-5">
					<Thumb
						path={headerThumbnail}
						title={item.title}
						meta={badgeFor(item)}
						eager
						fit="contain"
					/>
				</div>
			{:else if project}
				<aside
					aria-label={lang.value === 'id' ? 'Ringkasan Proyek' : 'Project Snapshot'}
					class="card hidden flex-col gap-6 p-8 lg:col-span-5 lg:flex"
				>
					<span class="label-micro">
						{lang.value === 'id' ? 'Ringkasan Proyek' : 'Project Snapshot'}
					</span>
					<div class="grid grid-cols-2 gap-4 border-b border-line pb-5">
						<div>
							<span class="label-micro block">{lang.value === 'id' ? 'Tahun' : 'Year'}</span>
							<b class="mt-1 block font-mono text-caption font-semibold text-ink">
								{project.year}
							</b>
						</div>
						<div>
							<span class="label-micro block">
								{lang.value === 'id' ? 'Kategori' : 'Category'}
							</span>
							<b class="mt-1 block font-mono text-caption font-semibold text-ink">
								{projectCategoryName(project.category)}
							</b>
						</div>
					</div>
					{#if snapshotKpis.length > 0}
						<div>
							{#each snapshotKpis as kpi, index (index)}
								<ResultRow value={kpi.value} label={kpi.label} />
							{/each}
						</div>
					{/if}
					{#if snapshotStack.length > 0}
						<div class="flex flex-col gap-3">
							<span class="label-micro">{content.ui.detailStack}</span>
							<StackChips items={snapshotStack} />
						</div>
					{/if}
				</aside>
			{/if}
		</header>

		{#if post}
			<div class="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
				<article class="max-w-3xl lg:col-span-8">
					<MarkdownArticle paragraphs={post.body} />
				</article>

				<aside class="hidden lg:sticky lg:top-28 lg:col-span-4 lg:flex lg:flex-col lg:gap-6">
					<div class={panelCardClass}>
						<span class="label-micro">
							{lang.value === 'id' ? 'Info Artikel' : 'Article Info'}
						</span>
						<div>
							<div class="flex items-baseline justify-between gap-4 border-b border-line py-3">
								<span class="label-micro">
									{lang.value === 'id' ? 'Dipublikasikan' : 'Published'}
								</span>
								<b class="font-mono text-caption font-semibold text-ink">{formattedPostDate}</b>
							</div>
							<div class="flex items-baseline justify-between gap-4 border-b border-line py-3">
								<span class="label-micro">
									{lang.value === 'id' ? 'Kategori' : 'Category'}
								</span>
								<b class="text-right font-mono text-caption font-semibold text-ink">
									{postCategoryName(post.category)}
								</b>
							</div>
							<div class="flex items-baseline justify-between gap-4 py-3">
								<span class="label-micro">
									{lang.value === 'id' ? 'Estimasi Baca' : 'Reading Time'}
								</span>
								<b class="font-mono text-caption font-semibold text-ink">
									{lang.value === 'id'
										? `${blogReadingMinutes} menit`
										: `${blogReadingMinutes} min`}
								</b>
							</div>
						</div>
						<button
							type="button"
							onclick={copyArticleLink}
							class="btn btn-outline w-full justify-center py-2.5 text-xs"
						>
							{hasCopiedArticleLink
								? lang.value === 'id'
									? 'Tautan Tersalin'
									: 'Link Copied'
								: lang.value === 'id'
									? 'Salin Tautan Artikel'
									: 'Copy Article Link'}
						</button>
					</div>

					{#if blogOutline.length > 0}
						<nav
							aria-label={lang.value === 'id' ? 'Daftar isi artikel' : 'Article outline'}
							class={panelCardClass}
						>
							<span class="label-micro">
								{lang.value === 'id' ? 'Daftar Isi' : 'On This Page'}
							</span>
							<ul class="flex flex-col gap-3">
								{#each blogOutline as heading, index (heading.id)}
									<li>
										<a
											href={`#${heading.id}`}
											class="group flex items-baseline gap-3 text-note text-ink-soft transition-colors duration-200 hover:text-ink"
										>
											<span class="font-mono text-micro text-ink-faint group-hover:text-ink">
												{String(index + 1).padStart(2, '0')}
											</span>
											<span>{heading.label}</span>
										</a>
									</li>
								{/each}
							</ul>
						</nav>
					{/if}
				</aside>
			</div>

			{#if post.faq?.length}
				<section class="mt-16">
					<h2 class="font-serif text-lead">{content.ui.detailFaq}</h2>
					<div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
						{#each post.faq as faq, index (index)}
							<div class="card p-6">
								<h3 class="group-title">
									{faq.q}
								</h3>
								<p class="mt-2 text-ink-mute">{faq.a}</p>
							</div>
						{/each}
					</div>
				</section>
			{/if}

			{#if adjacentArticles && (adjacentArticles.previousPost || adjacentArticles.nextPost)}
				<nav
					aria-label={lang.value === 'id' ? 'Navigasi artikel' : 'Article navigation'}
					class="mt-16 grid grid-cols-1 gap-6 border-t border-line pt-12 md:grid-cols-2"
				>
					<div>
						{#if adjacentArticles.previousPost}
							<a
								href={resolve(hrefFor(adjacentArticles.previousPost))}
								class="card-lift card flex h-full flex-col gap-2 p-6"
							>
								<span class="label-micro">
									{lang.value === 'id' ? '← Artikel Sebelumnya' : '← Previous Article'}
								</span>
								<span class="font-serif text-lg text-ink">
									{adjacentArticles.previousPost.title}
								</span>
							</a>
						{/if}
					</div>
					<div>
						{#if adjacentArticles.nextPost}
							<a
								href={resolve(hrefFor(adjacentArticles.nextPost))}
								class="card-lift card flex h-full flex-col items-end gap-2 p-6 text-right"
							>
								<span class="label-micro">
									{lang.value === 'id' ? 'Artikel Berikutnya →' : 'Next Article →'}
								</span>
								<span class="font-serif text-lg text-ink">
									{adjacentArticles.nextPost.title}
								</span>
							</a>
						{/if}
					</div>
				</nav>
			{/if}
		{:else if service}
			<div class="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
				<div class="flex max-w-3xl flex-col gap-6 lg:col-span-7">
					{#each paragraphs as paragraph, index (index)}
						{#if paragraph.startsWith('## ')}
							<h2 class="mt-8 font-serif text-lead">{paragraph.slice(3)}</h2>
						{:else}
							<p class="text-ink-mute">{paragraph}</p>
						{/if}
					{/each}
				</div>

				<aside class="{panelCardClass} lg:sticky lg:top-28 lg:col-span-5">
					<h3 class="card-title">{content.ui.detailOutcomes}</h3>
					<div>
						{#each service.outcomes as outcome, index (index)}
							<ResultRow value={outcome.value} label={outcome.label} />
						{/each}
					</div>
				</aside>
			</div>
		{/if}

		{#if project}
			<div class="mt-10 grid grid-cols-1 gap-6 sm:mt-14 lg:mt-16 lg:grid-cols-2">
				<section class="card p-5 sm:p-6 lg:p-8">
					<h3 class="card-title">{content.ui.detailProblem}</h3>
					<div class="mt-4 flex max-w-[65ch] flex-col gap-4 sm:gap-5">
						{#each problemParagraphs as paragraph, index (index)}
							<p class="leading-[1.65] text-base text-ink-soft sm:text-body">{paragraph}</p>
						{/each}
					</div>
				</section>
				<section class="card p-5 sm:p-6 lg:p-8">
					<h3 class="card-title">{content.ui.detailSolution}</h3>
					<div class="mt-4 flex max-w-[65ch] flex-col gap-4 sm:gap-5">
						{#each solution as paragraph, index (index)}
							<p class="leading-[1.65] text-base text-ink-soft sm:text-body">{paragraph}</p>
						{/each}
					</div>
				</section>
			</div>
		{/if}

		{#if sectionTitle}
			<h2 class="mt-10 font-serif text-lead sm:mt-14 lg:mt-16">{sectionTitle}</h2>
			<div class={featuresGridClass}>
				{#each features as feature, index (index)}
					<FeatureRow num={feature.value} text={feature.label} />
				{/each}
			</div>
		{/if}

		{#if service}
			<div class="mt-10 grid grid-cols-1 gap-6 sm:mt-14 lg:mt-16 lg:grid-cols-2">
				<section class={panelCardClass}>
					<h3 class="card-title">{content.ui.detailDeliverables}</h3>
					<StackChips items={service.deliverables} />
				</section>
				<section class={panelCardClass}>
					<h3 class="card-title">{content.ui.detailStack}</h3>
					<StackChips items={service.stack} />
				</section>
			</div>
		{:else if project}
			<div class="mt-10 grid grid-cols-1 gap-6 sm:mt-14 lg:mt-16 lg:grid-cols-2">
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

		{#if (project || service) && galleryItems.length > 0}
			<DocumentationCarousel
				items={galleryItems}
				title={item.title}
				heading={project ? content.ui.detailDocumentation : content.ui.detailServiceDocumentation}
				subtitle={content.ui.detailDocumentationHint}
			/>
		{/if}

		<DetailCta />

		{#if related.length > 0}
			<section class="mt-24">
				<h3 class="mb-8 font-serif text-lead">{content.ui.detailRelated}</h3>
				<div class="grid gap-6 {relatedGridClass}">
					{#each related as relatedItem, index (relatedItem.slug)}
						<RelatedCard
							href={hrefFor(relatedItem)}
							title={relatedItem.title}
							sub={subFor(relatedItem)}
							num={numFor(relatedItem, index)}
							thumbnail={resolvePrimaryThumbnail(relatedItem)}
						/>
					{/each}
				</div>
			</section>
		{/if}
	</div>
</div>

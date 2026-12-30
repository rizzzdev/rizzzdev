<script lang="ts">
	import { resolve } from '$app/paths';
	import { Icon, Badge, ProjectArt, Thumb } from '$lib/components';
	import { content, hrefFor, projectCategoryName } from '$lib/features/cms';
	import { splitParagraphs } from '$lib/features/portfolio';
	import { resolvePrimaryThumbnail, type Project } from '$lib/data';

	let { project, delay = 0 }: { project: Project; delay?: number } = $props();

	const detailHref = $derived(resolve(hrefFor(project)));
	const primaryThumbnail = $derived(resolvePrimaryThumbnail(project));
	const galleryCount = $derived(project.gallery?.length ?? 0);
	const cardSummary = $derived(splitParagraphs(project.summary)[0] ?? project.summary);
</script>

<article class="group card-lift card flex flex-col" data-reveal data-reveal-delay={delay}>
	<a
		class="work-art aspect-art relative"
		href={detailHref}
		aria-label={`${project.title} — view case study`}
	>
		{#if primaryThumbnail}
			<Thumb
				path={primaryThumbnail}
				title={project.title}
				meta={projectCategoryName(project.category)}
			/>
		{:else}
			<ProjectArt slug={project.slug} />
		{/if}
		{#if galleryCount > 1}
			<span
				class="absolute right-3 bottom-3 border border-line bg-base/85 px-2 py-0.5 font-mono text-[10px] tracking-wider text-ink uppercase backdrop-blur-sm"
			>
				{galleryCount} slides
			</span>
		{/if}
	</a>
	<div class="flex flex-1 flex-col gap-4 p-5 sm:p-6">
		<div class="flex items-center justify-between gap-3">
			<span class="font-mono text-meta tracking-mono text-ink-mute">{project.year}</span>
			<Badge pill>{projectCategoryName(project.category)}</Badge>
		</div>
		<h3 class="card-title">
			<a href={detailHref} class="transition-colors duration-300 hover:text-ink-mute"
				>{project.title}</a
			>
		</h3>
		<p class="line-clamp-3 text-caption text-ink-mute">{cardSummary}</p>
		<div class="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-1">
			{#if project.links.demo}
				<a
					href={project.links.demo}
					rel="external"
					aria-label={`${project.title} live demo`}
					class="inline-flex min-h-11 items-center gap-2 py-2 font-mono text-meta font-semibold tracking-mono-sm text-ink-soft uppercase transition-colors duration-300 hover:text-ink"
				>
					<span>{content.ui.workLiveDemo}</span>
					<Icon
						name="arrow-up-right"
						size={14}
						class="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
					/>
				</a>
			{/if}
			{#if project.links.github}
				<a
					href={project.links.github}
					rel="external"
					aria-label={`${project.title} on GitHub`}
					class="inline-flex min-h-11 items-center gap-2 py-2 font-mono text-meta font-semibold tracking-mono-sm text-ink-soft uppercase transition-colors duration-300 hover:text-ink"
				>
					<span>{content.ui.workGithub}</span>
					<Icon
						name="arrow-up-right"
						size={14}
						class="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
					/>
				</a>
			{/if}
		</div>
	</div>
</article>

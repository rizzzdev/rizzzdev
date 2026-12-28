<script lang="ts">
	import { resolve } from '$app/paths';
	import { Icon, Badge, ProjectArt, Thumb } from '$lib/components';
	import { content, hrefFor, projectCategoryName } from '$lib/features/cms';
	import type { Project } from '$lib/data';

	let { project, delay = 0 }: { project: Project; delay?: number } = $props();

	const detailHref = $derived(resolve(hrefFor(project)));
	const hasThumbnail = $derived(Boolean(project.thumbnail));
</script>

<article class="group card-lift card flex flex-col" data-reveal data-reveal-delay={delay}>
	<a
		class="work-art aspect-art"
		href={detailHref}
		aria-label={`${project.title} — view case study`}
	>
		{#if hasThumbnail}
			<Thumb
				path={project.thumbnail}
				title={project.title}
				meta={projectCategoryName(project.category)}
			/>
		{:else}
			<ProjectArt slug={project.slug} />
		{/if}
	</a>
	<div class="flex flex-1 flex-col gap-4 p-6">
		<div class="flex items-center justify-between gap-3">
			<span class="font-mono text-meta tracking-mono text-ink-mute">{project.year}</span>
			<Badge pill>{projectCategoryName(project.category)}</Badge>
		</div>
		<h3 class="card-title">
			<a href={detailHref} class="transition-colors duration-300 hover:text-ink-mute"
				>{project.title}</a
			>
		</h3>
		<p class="text-caption text-ink-mute">{project.summary}</p>
		<div class="mt-auto flex gap-6 pt-2">
			{#if project.links.demo}
				<a
					href={project.links.demo}
					rel="external"
					aria-label={`${project.title} live demo`}
					class="inline-flex items-center gap-2 font-mono text-meta font-semibold tracking-mono-sm text-ink-soft uppercase transition-colors duration-300 hover:text-ink"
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
					class="inline-flex items-center gap-2 font-mono text-meta font-semibold tracking-mono-sm text-ink-soft uppercase transition-colors duration-300 hover:text-ink"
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

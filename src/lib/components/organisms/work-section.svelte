<script lang="ts">
	import { SectionHeader, CopyText, WorkCard } from '$lib/components';
	import { content } from '$lib/features/cms';
	import {
		getFilters,
		portfolioFilter,
		setFilter,
		visibleProjectsFor
	} from '$lib/features/portfolio';

	const filters = $derived(getFilters());
	const visibleProjects = $derived(visibleProjectsFor(portfolioFilter.active));
</script>

<section id="work" class="section">
	<div class="container-lux">
		<div class="flex flex-wrap items-end justify-between gap-6">
			<div data-reveal>
				<SectionHeader eyebrow={content.copy.eyebrowWork}>
					<CopyText text={content.copy.titleWork} />
				</SectionHeader>
			</div>
			<div
				class="mt-12 flex flex-wrap gap-3"
				role="group"
				aria-label="Filter projects"
				data-reveal
				data-reveal-delay={200}
			>
				{#each filters as filter (filter.key)}
					<button
						type="button"
						class="filter-pill"
						aria-pressed={portfolioFilter.active === filter.key}
						onclick={() => setFilter(filter.key)}
					>
						{filter.label}
					</button>
				{/each}
			</div>
		</div>

		{#key portfolioFilter.active}
			<div class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
				{#each visibleProjects as project, index (project.slug)}
					<WorkCard {project} delay={index * 120} />
				{/each}
			</div>
		{/key}
	</div>
</section>

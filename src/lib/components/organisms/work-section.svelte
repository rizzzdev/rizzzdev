<script lang="ts">
	import { Button, EmptyStateCard, SectionHeader, CopyText, WorkCard } from '$lib/components';
	import { content, lang, langHref } from '$lib/features/cms';
	import {
		getFilters,
		portfolioFilter,
		setFilter,
		visibleProjectsFor
	} from '$lib/features/portfolio';

	const filters = $derived(getFilters());
	const visibleProjects = $derived(visibleProjectsFor(portfolioFilter.active));
</script>

<section id="projects" class="section">
	<div class="container-lux">
		<div class="flex flex-wrap items-end justify-between gap-6">
			<div data-reveal>
				<SectionHeader eyebrow={content.copy.eyebrowWork}>
					<CopyText text={content.copy.titleWork} />
				</SectionHeader>
			</div>
			<div class="mb-4" data-reveal data-reveal-delay={200}>
				<Button href={langHref('/projects')} variant="ghost" icon="arrow-right"
					>{content.ui.workAllProjects}</Button
				>
			</div>
		</div>

		<div
			class="mt-8 flex flex-wrap gap-3"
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

		{#key portfolioFilter.active}
			{#if visibleProjects.length === 0}
				<div class="mt-12">
					<EmptyStateCard
						iconName="work"
						title={lang.value === 'id'
							? 'Belum ada proyek pilihan di kategori ini'
							: 'No selected projects in this category'}
						description={lang.value === 'id'
							? 'Pilih kategori lain atau lihat seluruh portofolio proyek.'
							: 'Try another category or browse all projects.'}
					>
						{#snippet action()}
							<Button type="button" variant="outline" onclick={() => setFilter('all')}>
								{content.ui.filterAll}
							</Button>
						{/snippet}
					</EmptyStateCard>
				</div>
			{:else}
				<div class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
					{#each visibleProjects as project, index (project.slug)}
						<WorkCard {project} delay={index * 120} />
					{/each}
				</div>
			{/if}
		{/key}
	</div>
</section>

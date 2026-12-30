<script lang="ts">
	import {
		BackHomeLink,
		Button,
		EmptyStateCard,
		Eyebrow,
		PaginationControl,
		SearchInput,
		WorkCard
	} from '$lib/components';
	import { content, lang, langHref } from '$lib/features/cms';
	import { filterAndPaginateProjects, getFilters } from '$lib/features/portfolio';

	const description = $derived(content.ui.metaWorkDescription);

	let activeCategory = $state('all');
	let searchQuery = $state('');
	let currentPage = $state(1);
	const pageSize = 9;

	const categoryFilters = $derived(getFilters());

	const filteredResult = $derived(
		filterAndPaginateProjects(content.projects, {
			category: activeCategory,
			query: searchQuery,
			page: currentPage,
			pageSize
		})
	);

	function selectCategory(categoryKey: string): void {
		activeCategory = categoryKey;
		currentPage = 1;
	}

	function handleSearchInput(): void {
		currentPage = 1;
	}

	function resetFilters(): void {
		activeCategory = 'all';
		searchQuery = '';
		currentPage = 1;
	}
</script>

<svelte:head>
	<title>{content.ui.metaWorkTitle} — {content.site.name}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={`${content.ui.metaWorkTitle} — ${content.site.name}`} />
	<meta property="og:description" content={description} />
	<meta name="twitter:title" content={`${content.ui.metaWorkTitle} — ${content.site.name}`} />
	<meta name="twitter:description" content={description} />
</svelte:head>

<div class="min-h-svh pt-34 pb-24">
	<div class="container-lux">
		<BackHomeLink href={langHref('/')} label={content.ui.indexBackHome} />

		<header class="w-full">
			<Eyebrow>{content.copy.workIndexEyebrow}</Eyebrow>
			<h1 class="mt-4 font-serif text-detail tracking-title">
				{content.copy.workIndexHeading}
				{#if content.copy.workIndexEmphasis}<em>{content.copy.workIndexEmphasis}</em>{/if}.
			</h1>
			<p class="mt-6 max-w-xl text-body text-ink-mute lg:max-w-2xl">
				{content.copy.workIndexTagline}
			</p>
		</header>

		<section class="mt-12">
			<div
				class="flex flex-col gap-4 border-y border-line py-5 lg:flex-row lg:items-center lg:justify-between"
			>
				<div class="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
					{#each categoryFilters as filterItem (filterItem.key)}
						<button
							type="button"
							class="filter-pill"
							aria-pressed={activeCategory === filterItem.key}
							onclick={() => selectCategory(filterItem.key)}
						>
							{filterItem.label}
						</button>
					{/each}
				</div>

				<div class="w-full lg:w-72">
					<SearchInput
						bind:value={searchQuery}
						oninput={handleSearchInput}
						onsearch={handleSearchInput}
						placeholder={lang.value === 'id'
							? 'Cari proyek atau stack...'
							: 'Search projects or stack...'}
					/>
				</div>
			</div>
		</section>

		<section class="mt-12">
			<div class="mb-6 flex items-baseline justify-between gap-4">
				<h2 class="font-serif text-list">{content.copy.workIndexGroupTitle}</h2>
				<span class="font-mono text-meta text-ink-mute">
					{filteredResult.totalItems}
					{lang.value === 'id' ? 'proyek' : 'projects'}
				</span>
			</div>

			{#if filteredResult.items.length === 0}
				<EmptyStateCard
					iconName="work"
					title={lang.value === 'id' ? 'Proyek tidak ditemukan' : 'No matching projects'}
					description={lang.value === 'id'
						? 'Coba ubah kata kunci pencarian atau pilih kategori lain.'
						: 'Try clearing your search query or selecting another category.'}
				>
					{#snippet action()}
						<Button type="button" variant="outline" onclick={resetFilters}>
							{lang.value === 'id' ? 'Reset Filter' : 'Reset Filters'}
						</Button>
					{/snippet}
				</EmptyStateCard>
			{:else}
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
					{#each filteredResult.items as project, index (project.slug)}
						<WorkCard {project} delay={index * 90} />
					{/each}
				</div>

				{#if filteredResult.totalPages > 1}
					<div class="mt-12">
						<PaginationControl
							currentPage={filteredResult.currentPage}
							totalPages={filteredResult.totalPages}
							totalItems={filteredResult.totalItems}
							{pageSize}
							onpagechange={(targetPage) => (currentPage = targetPage)}
						/>
					</div>
				{/if}
			{/if}
		</section>
	</div>
</div>

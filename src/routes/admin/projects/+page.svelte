<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { ActionData, PageData } from './$types';
	import type { GalleryMediaItem } from '$lib/data';
	import type { ProjectRecord } from '$lib/modules/projects';
	import { AdminProjectImportModal } from '$lib/components/admin';
	import { DataTable } from '$lib/components/organisms';
	import {
		BulkActionBar,
		CustomSelect,
		GalleryUploadInput,
		ImageUploadInput,
		PaginationControl,
		StringListInput,
		ValueLabelListInput,
		createBulkSelection,
		executeBulkDeleteRequest,
		requestConfirm,
		type ValueLabelItem
	} from '$lib/components/molecules';
	import {
		Badge,
		Button,
		FormField,
		Icon,
		Input,
		Spinner,
		Textarea,
		TriStateCheckbox
	} from '$lib/components/atoms';
	import { formatToWIB } from '$lib/modules/shared';

	interface PageProperties {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: PageProperties = $props();

	let showCreateModal = $state(false);
	let showImportModal = $state(false);
	let selectedEditProject = $state<ProjectRecord | null>(null);
	let isSubmitting = $state(false);

	// Create form reactive state
	let createLanguage = $state('EN');
	let createCategory = $state('');
	let createSelectedStacks = $state<string[]>([]);
	let createThumbnailUrl = $state('');
	let createGallery = $state<GalleryMediaItem[]>([]);
	let createSolution = $state<string[]>([]);
	let createFeatures = $state<ValueLabelItem[]>([]);
	let createKpis = $state<ValueLabelItem[]>([]);

	// Edit form reactive state
	let editCategory = $state('');
	let editSelectedStacks = $state<string[]>([]);
	let editThumbnailUrl = $state('');
	let editGallery = $state<GalleryMediaItem[]>([]);
	let editSolution = $state<string[]>([]);
	let editFeatures = $state<ValueLabelItem[]>([]);
	let editKpis = $state<ValueLabelItem[]>([]);

	let currentPage = $state(1);
	const pageSize = 8;
	const totalPages = $derived(Math.max(1, Math.ceil(data.projects.length / pageSize)));
	const paginatedProjects = $derived(
		data.projects.slice((currentPage - 1) * pageSize, currentPage * pageSize)
	);
	const visibleProjectIds = $derived(paginatedProjects.map((projectItem) => projectItem.id));

	const selection = createBulkSelection();
	let isBulkDeleting = $state(false);
	let bulkFeedback = $state<{ type: 'success' | 'error'; message: string } | null>(null);

	async function handleBulkDelete(): Promise<void> {
		if (selection.count === 0) return;
		const confirmed = await requestConfirm({
			title: `Hapus ${selection.count} proyek?`,
			message: `${selection.count} proyek terpilih akan dihapus (soft delete).`,
			confirmLabel: 'Hapus',
			cancelLabel: 'Batal'
		});
		if (!confirmed) return;

		isBulkDeleting = true;
		bulkFeedback = null;
		try {
			const result = await executeBulkDeleteRequest('/api/admin/projects/bulk-delete', {
				ids: selection.selectedIds
			});
			if (!result.ok) {
				throw new Error(result.message || 'Gagal menghapus proyek terpilih.');
			}
			bulkFeedback = {
				type: 'success',
				message: `${result.deletedCount ?? selection.count} proyek berhasil dihapus.`
			};
			selection.clear();
			await invalidateAll();
		} catch (errorInstance: unknown) {
			bulkFeedback = {
				type: 'error',
				message: errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus proyek.'
			};
		} finally {
			isBulkDeleting = false;
		}
	}

	const languageOptions = [
		{ value: 'EN', label: 'English (EN)' },
		{ value: 'ID', label: 'Indonesia (ID)' }
	];

	const categoryOptions = $derived(
		data.categories.map((categoryItem) => ({
			value: categoryItem.slug,
			label: categoryItem.name
		}))
	);

	const techStackOptions = $derived(
		data.techStacks.map((techItem) => ({
			value: techItem.slug,
			label: techItem.name,
			badge: techItem.role || undefined
		}))
	);

	const existingProjectSlugs = $derived(
		Array.from(new Set(data.projects.map((projectItem) => projectItem.slug)))
	);

	const registeredStackSlugs = $derived(data.techStacks.map((techItem) => techItem.slug));
	const registeredCategorySlugs = $derived(
		data.categories.map((categoryItem) => categoryItem.slug)
	);

	function toValueLabelItems(
		rawItems: Array<{ value?: string; label?: string } | string> | undefined
	): ValueLabelItem[] {
		if (!rawItems || rawItems.length === 0) return [];
		return rawItems.map((item) => ({
			value: typeof item === 'object' && item ? item.value || '' : '',
			label: typeof item === 'object' && item ? item.label || '' : String(item)
		}));
	}

	function openCreateModal(): void {
		createLanguage = 'EN';
		createCategory = data.categories[0]?.slug ?? '';
		createSelectedStacks = [];
		createThumbnailUrl = '';
		createGallery = [];
		createSolution = [];
		createFeatures = [];
		createKpis = [];
		showCreateModal = true;
	}

	function closeCreateModal(): void {
		showCreateModal = false;
	}

	function openEditModal(projectRecord: ProjectRecord): void {
		selectedEditProject = projectRecord;
		editCategory = projectRecord.category || '';
		editSelectedStacks = projectRecord.stack ? [...projectRecord.stack] : [];
		editThumbnailUrl = projectRecord.thumbnailUrl || '';
		editGallery = projectRecord.gallery
			? projectRecord.gallery.map((galleryItem) => ({ ...galleryItem }))
			: [];
		editSolution = projectRecord.solution ? [...projectRecord.solution] : [];
		editFeatures = toValueLabelItems(projectRecord.features);
		editKpis = toValueLabelItems(projectRecord.kpis);
	}

	function closeEditModal(): void {
		selectedEditProject = null;
	}

	function isLastSelectedInLang(project: ProjectRecord): boolean {
		if (!project.selected) return false;
		return project.lang === 'EN' ? data.selectedCounts.en <= 1 : data.selectedCounts.id <= 1;
	}
</script>

<svelte:head>
	<title>Projects CMS — rizzzdev</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<!-- Page Header in Content Container -->
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-ink">Proyek (Projects)</h1>
			<p class="mt-1 text-xs text-ink-mute">
				Kelola daftar portofolio proyek nyata dan status Selected Project (beranda/CV). Otomatis
				dibuat dalam 2 bahasa.
			</p>
			<div class="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px]">
				<span
					class="border px-2 py-0.5 {data.selectedCounts.en > 0
						? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
						: 'border-amber-500/30 bg-amber-500/10 text-amber-300'}"
				>
					Selected EN: {data.selectedCounts.en}
				</span>
				<span
					class="border px-2 py-0.5 {data.selectedCounts.id > 0
						? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
						: 'border-amber-500/30 bg-amber-500/10 text-amber-300'}"
				>
					Selected ID: {data.selectedCounts.id}
				</span>
				<span class="text-ink-faint">(Minimal 1 per bahasa)</span>
			</div>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<Button
				variant="outline"
				onclick={() => (showImportModal = true)}
				class="h-9 px-4 text-xs font-semibold"
			>
				<Icon name="upload_file" size={16} class="mr-1.5" />
				<span>Import JSON</span>
			</Button>
			<Button variant="solid" onclick={openCreateModal} class="h-9 px-4 text-xs font-semibold">
				<Icon name="add" size={16} class="mr-1.5" />
				<span>Tambah Proyek</span>
			</Button>
		</div>
	</div>

	<!-- Filter Language & Category Tabs -->
	<div class="flex flex-wrap items-center justify-between gap-4 border-b border-line/60 pb-3">
		<div class="flex items-center gap-2">
			<span class="text-xs font-medium text-ink-mute">Bahasa:</span>
			<a
				href={resolve('/admin/projects')}
				class="px-3 py-1 text-xs font-medium transition-colors {data.currentLanguage === 'ALL'
					? 'bg-ink font-semibold text-base'
					: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
			>
				Semua ({data.languageCounts.total})
			</a>
			<a
				href={resolve('/admin/projects?lang=EN')}
				class="px-3 py-1 text-xs font-medium transition-colors {data.currentLanguage === 'EN'
					? 'bg-ink font-semibold text-base'
					: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
			>
				English (EN) ({data.languageCounts.en})
			</a>
			<a
				href={resolve('/admin/projects?lang=ID')}
				class="px-3 py-1 text-xs font-medium transition-colors {data.currentLanguage === 'ID'
					? 'bg-ink font-semibold text-base'
					: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
			>
				Indonesia (ID) ({data.languageCounts.id})
			</a>
		</div>

		{#if data.categories.length > 0}
			<div class="flex items-center gap-2">
				<span class="text-xs font-medium text-ink-mute">Kategori:</span>
				<a
					href={resolve('/admin/projects')}
					class="px-2.5 py-1 text-xs transition-colors {data.currentCategory === 'ALL'
						? 'bg-surface-2 font-semibold text-ink'
						: 'text-ink-mute hover:text-ink'}"
				>
					Semua ({data.categoryCounts.all})
				</a>
				{#each data.categories as categoryItem (categoryItem.slug)}
					<a
						href={resolve(`/admin/projects?category=${categoryItem.slug}`)}
						class="px-2.5 py-1 text-xs transition-colors {data.currentCategory === categoryItem.slug
							? 'bg-surface-2 font-semibold text-ink'
							: 'text-ink-mute hover:text-ink'}"
					>
						{categoryItem.name} ({data.categoryCounts[categoryItem.slug] ?? 0})
					</a>
				{/each}
			</div>
		{/if}
	</div>

	<!-- Feedback Alert -->
	{#if bulkFeedback}
		<div
			class="border p-4 text-xs {bulkFeedback.type === 'error'
				? 'border-red-500/30 bg-red-500/10 text-red-400'
				: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'}"
		>
			{bulkFeedback.type === 'error' ? '✕' : '✓'}
			{bulkFeedback.message}
		</div>
	{:else if form?.errorMessage}
		<div class="border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-400">
			✕ {form.errorMessage}
		</div>
	{:else if form?.successMessage}
		<div class="border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-400">
			✓ {form.successMessage}
		</div>
	{/if}

	<BulkActionBar
		selectedCount={selection.count}
		isDeleting={isBulkDeleting}
		itemLabel="proyek"
		ondelete={() => void handleBulkDelete()}
		onclear={() => selection.clear()}
	/>

	<!-- Projects Data Table with Smart Pagination -->
	<DataTable
		items={paginatedProjects}
		emptyTitle="Belum Ada Proyek"
		emptyDescription="Belum ada proyek portofolio yang tersimpan."
		emptyIcon="work"
	>
		{#snippet header()}
			<tr>
				<th class="w-10 px-4 py-3">
					<TriStateCheckbox
						checked={selection.isAllVisibleSelected(visibleProjectIds)}
						indeterminate={selection.isSomeVisibleSelected(visibleProjectIds)}
						ariaLabel="Pilih semua proyek di halaman ini"
						onchange={() => selection.toggleAllVisible(visibleProjectIds)}
					/>
				</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Media</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Bahasa</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Tahun</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Judul &amp; Kategori</th
				>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Slug</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Selected</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Diperbarui</th>
				<th class="px-4 py-3 text-right text-xs font-semibold text-ink-mute uppercase">Aksi</th>
			</tr>
		{/snippet}

		{#snippet row(projectRecord)}
			{@const previewThumb = projectRecord.thumbnailUrl || projectRecord.gallery[0]?.url || ''}
			<tr
				class="transition-colors hover:bg-surface-2/50 {selection.has(projectRecord.id)
					? 'bg-surface-2/70'
					: ''}"
			>
				<td class="w-10 px-4 py-3">
					<TriStateCheckbox
						checked={selection.has(projectRecord.id)}
						ariaLabel={`Pilih proyek ${projectRecord.title}`}
						onchange={() => selection.toggleOne(projectRecord.id)}
					/>
				</td>
				<td class="px-4 py-3">
					<div class="flex items-center gap-2">
						<div class="h-9 w-14 overflow-hidden border border-line bg-surface-2">
							{#if previewThumb}
								<img
									src={previewThumb}
									alt={projectRecord.title}
									loading="lazy"
									class="size-full object-cover"
								/>
							{:else}
								<div class="flex size-full items-center justify-center text-ink-faint">
									<Icon name="image" size={14} />
								</div>
							{/if}
						</div>
						{#if projectRecord.gallery.length > 0}
							<span class="font-mono text-[10px] text-ink-mute">
								+{projectRecord.gallery.length}
							</span>
						{/if}
					</div>
				</td>
				<td class="px-4 py-3">
					<Badge variant="outline" class="font-mono text-[10px] uppercase">
						{projectRecord.lang}
					</Badge>
				</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">{projectRecord.year || '—'}</td>
				<td class="px-4 py-3">
					<div class="flex flex-col">
						<div class="flex items-center gap-2">
							<span class="font-semibold text-ink">{projectRecord.title}</span>
							{#if projectRecord.category}
								<span
									class="py-0.2 border border-line-soft bg-surface-2 px-1.5 font-mono text-[9px] tracking-wider text-ink-mute uppercase"
								>
									{projectRecord.category}
								</span>
							{/if}
						</div>
						<span class="max-w-md truncate text-xs text-ink-mute">
							{projectRecord.summary}
						</span>
					</div>
				</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">/{projectRecord.slug}</td>
				<td class="px-4 py-3">
					<form
						method="POST"
						action="?/toggleSelected"
						use:enhance={() => {
							isSubmitting = true;
							return async ({ update }) => {
								await update();
								isSubmitting = false;
							};
						}}
					>
						<input type="hidden" name="projectId" value={projectRecord.id} />
						<button
							type="submit"
							disabled={isSubmitting || isLastSelectedInLang(projectRecord)}
							class="transition-transform {isLastSelectedInLang(projectRecord)
								? 'cursor-not-allowed opacity-75'
								: 'cursor-pointer hover:scale-105'}"
							title={isLastSelectedInLang(projectRecord)
								? `Minimal 1 Selected Project wajib aktif untuk bahasa ${projectRecord.lang}`
								: 'Klik untuk mengubah status Selected Project di beranda/CV'}
						>
							{#if projectRecord.selected}
								<Badge
									variant="solid"
									class="bg-amber-500/20 font-bold text-amber-300 hover:bg-amber-500/30"
								>
									Selected ★
								</Badge>
							{:else}
								<Badge variant="outline" class="text-ink-mute hover:text-ink">Standard</Badge>
							{/if}
						</button>
					</form>
				</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">
					{formatToWIB(projectRecord.updatedAt)}
				</td>
				<td class="px-4 py-3 text-right">
					<div class="flex items-center justify-end gap-1">
						<!-- Tombol Update / Edit Data -->
						<Button
							type="button"
							variant="ghost"
							onclick={() => openEditModal(projectRecord)}
							ariaLabel="Ubah proyek"
							class="h-7 px-2 text-xs text-ink-mute hover:text-ink"
						>
							<Icon name="edit" size={16} />
						</Button>

						<!-- Tombol Hapus Data -->
						<form
							method="POST"
							action="?/delete"
							use:enhance={() => {
								isSubmitting = true;
								return async ({ update }) => {
									await update();
									isSubmitting = false;
								};
							}}
							class="inline-block"
						>
							<input type="hidden" name="projectId" value={projectRecord.id} />
							<Button
								type="submit"
								variant="ghost"
								disabled={isSubmitting}
								ariaLabel="Hapus proyek"
								class="h-7 px-2 text-xs text-ink-mute hover:text-red-400"
							>
								<Icon name="delete" size={16} />
							</Button>
						</form>
					</div>
				</td>
			</tr>
		{/snippet}

		{#snippet pagination()}
			<PaginationControl
				{currentPage}
				{totalPages}
				totalItems={data.projects.length}
				{pageSize}
				onpagechange={(targetPageNumber) => {
					currentPage = targetPageNumber;
					selection.clear();
				}}
			/>
		{/snippet}
	</DataTable>
</div>

<!-- Modal Dialog Create Project (Scrollable on small screens) -->
{#if showCreateModal}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6"
	>
		<div
			class="card my-auto flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden border border-line bg-surface shadow-2xl"
		>
			<div
				class="flex flex-shrink-0 items-start justify-between border-b border-line bg-surface px-6 py-4"
			>
				<div>
					<h3 class="text-lg font-bold text-ink">Tambah Proyek Baru</h3>
					<p class="mt-0.5 text-xs text-ink-mute">
						Buat proyek baru. Otomatis dibuatkan draf dalam 2 bahasa (EN &amp; ID) sekaligus.
					</p>
				</div>
				<button
					type="button"
					onclick={closeCreateModal}
					class="p-1 text-ink-mute transition-colors hover:text-ink"
					aria-label="Tutup dialog"
				>
					<Icon name="close" size={18} />
				</button>
			</div>

			<form
				method="POST"
				action="?/create"
				use:enhance={() => {
					isSubmitting = true;
					return async ({ update }) => {
						await update();
						isSubmitting = false;
						showCreateModal = false;
					};
				}}
				class="flex flex-1 flex-col overflow-hidden"
			>
				<div class="flex-1 space-y-4 overflow-y-auto p-6">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div class="flex flex-col gap-1.5">
							<label for="create_project_lang" class="text-xs font-semibold text-ink"
								>Bahasa Utama</label
							>
							<CustomSelect
								id="create_project_lang"
								name="lang"
								bind:value={createLanguage}
								options={languageOptions}
								searchable={false}
							/>
						</div>

						<div class="flex flex-col gap-1.5">
							<label for="create_project_category" class="text-xs font-semibold text-ink"
								>Kategori</label
							>
							<CustomSelect
								id="create_project_category"
								name="category"
								bind:value={createCategory}
								options={categoryOptions}
								searchable={true}
								placeholder="Pilih kategori proyek..."
							/>
						</div>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="year" label="Tahun Pembuatan" name="year">
							<Input id="year" name="year" placeholder="2026" value="2026" />
						</FormField>

						<FormField id="sortOrder" label="Urutan Tampil (Sort Order)" name="sortOrder">
							<Input id="sortOrder" name="sortOrder" type="number" placeholder="1" value={1} />
						</FormField>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="title" label="Judul Proyek" name="title" required>
							<Input id="title" name="title" placeholder="Contoh: Aurora Commerce" required />
						</FormField>

						<FormField id="slug" label="Slug URL" name="slug" required>
							<Input id="slug" name="slug" placeholder="aurora-commerce" required />
						</FormField>
					</div>

					<FormField
						id="summary"
						label="Deskripsi &amp; Pain Point Pengguna (Summary)"
						name="summary"
					>
						<Textarea
							id="summary"
							name="summary"
							rows={4}
							placeholder="Jelaskan konteks pengguna dan pain point nyata secara terstruktur (boleh beberapa paragraf)..."
						/>
					</FormField>

					<!-- Image / Thumbnail with Instant Upload & Live Preview -->
					<ImageUploadInput
						id="thumbnailUrl"
						name="thumbnailUrl"
						bind:value={createThumbnailUrl}
						label="Thumbnail / Cover Proyek"
						placeholder="https://... atau klik Upload"
					/>

					<!-- Multi-Image Documentation Carousel Gallery -->
					<GalleryUploadInput
						name="gallery"
						label="Galeri Dokumentasi Proyek (Carousel Client)"
						bind:items={createGallery}
						currentCoverUrl={createThumbnailUrl}
						onSetCover={(coverUrl) => (createThumbnailUrl = coverUrl)}
					/>

					<!-- Multi-Select Tech Stacks Dropdown -->
					<div class="flex flex-col gap-1.5">
						<label for="create_project_stack" class="text-xs font-semibold text-ink">
							Teknologi yang Digunakan (Tech Stacks)
						</label>
						<CustomSelect
							id="create_project_stack"
							name="stack"
							bind:value={createSelectedStacks}
							options={techStackOptions}
							multiple={true}
							searchable={true}
							placeholder="Pilih teknologi yang digunakan..."
						/>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="demoUrl" label="URL Demo Publik (Opsional)" name="demoUrl">
							<Input id="demoUrl" name="demoUrl" placeholder="https://demo.example.com" />
						</FormField>

						<FormField id="githubUrl" label="URL GitHub Repository (Opsional)" name="githubUrl">
							<Input id="githubUrl" name="githubUrl" placeholder="https://github.com/..." />
						</FormField>
					</div>

					<!-- Problem Statement -->
					<FormField
						id="problem"
						label="Tantangan / Latar Belakang Masalah (Problem)"
						name="problem"
					>
						<Textarea
							id="problem"
							name="problem"
							rows={4}
							placeholder="Apa tantangan utama yang dihadapi sebelum proyek ini dibangun..."
						/>
					</FormField>

					<!-- Solution Steps (Daftar Opsi Dinamis: Tambah, Ubah, Hapus) -->
					<StringListInput
						name="solution"
						label="Solusi Teknis &amp; Arsitektur"
						bind:items={createSolution}
						placeholder="Contoh: Implementasi Clean Architecture, Redis Caching..."
						addButtonLabel="Tambah Poin Solusi"
					/>

					<!-- Key Highlights (Pasangan Nomor/Label) -->
					<ValueLabelListInput
						name="features"
						label="Sorotan Utama (Key Highlights)"
						bind:items={createFeatures}
						valuePlaceholder="01, 02..."
						labelPlaceholder="Sorotan fitur/arsitektur utama..."
						addButtonLabel="Tambah Sorotan Utama"
					/>

					<!-- KPIs / Impact Metrics (Pasangan Nilai & Keterangan) -->
					<ValueLabelListInput
						name="kpis"
						label="Hasil / Dampak Metrik (KPIs)"
						bind:items={createKpis}
						valuePlaceholder="0,8 dtk, 99.9%..."
						labelPlaceholder="Rata-rata waktu checkout, Uptime..."
						addButtonLabel="Tambah Metrik KPI"
					/>

					<!-- Selected Project Checkbox -->
					<div class="flex items-center gap-2 border border-line-soft bg-surface-2/40 p-3">
						<input
							id="selected"
							name="selected"
							type="checkbox"
							value="true"
							class="size-4 border-line bg-surface-2 text-ink"
						/>
						<label for="selected" class="cursor-pointer text-xs text-ink">
							Tampilkan sebagai <strong>Selected Project</strong> di beranda &amp; halaman CV
						</label>
					</div>
				</div>

				<div
					class="flex flex-shrink-0 items-center justify-end gap-3 border-t border-line bg-surface px-6 py-4"
				>
					<Button type="button" variant="outline" onclick={closeCreateModal}>Batal</Button>
					<Button type="submit" disabled={isSubmitting} class="disabled:opacity-50">
						{#if isSubmitting}
							<Spinner size={14} class="mr-1.5" />
							<span>Menyimpan...</span>
						{:else}
							<Icon name="check" size={16} class="mr-1.5" />
							<span>Simpan (2 Bahasa Sekaligus)</span>
						{/if}
					</Button>
				</div>
			</form>
		</div>
	</div>
{/if}

<!-- Modal Dialog Edit Project (Scrollable on small screens) -->
{#if selectedEditProject}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6"
	>
		<div
			class="card my-auto flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden border border-line bg-surface shadow-2xl"
		>
			<div
				class="flex flex-shrink-0 items-start justify-between border-b border-line bg-surface px-6 py-4"
			>
				<div>
					<h3 class="text-lg font-bold text-ink">Edit Proyek</h3>
					<p class="mt-0.5 text-xs text-ink-mute">
						Perbarui rincian proyek ({selectedEditProject.lang}) — {selectedEditProject.title}.
					</p>
				</div>
				<button
					type="button"
					onclick={closeEditModal}
					class="p-1 text-ink-mute transition-colors hover:text-ink"
					aria-label="Tutup dialog"
				>
					<Icon name="close" size={18} />
				</button>
			</div>

			<form
				method="POST"
				action="?/update"
				use:enhance={() => {
					isSubmitting = true;
					return async ({ update }) => {
						await update();
						isSubmitting = false;
						selectedEditProject = null;
					};
				}}
				class="flex flex-1 flex-col overflow-hidden"
			>
				<input type="hidden" name="projectId" value={selectedEditProject.id} />

				<div class="flex-1 space-y-4 overflow-y-auto p-6">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="edit_lang" label="Bahasa" name="lang">
							<Input id="edit_lang" name="lang" value={selectedEditProject.lang} disabled />
						</FormField>

						<div class="flex flex-col gap-1.5">
							<label for="edit_project_category" class="text-xs font-semibold text-ink"
								>Kategori</label
							>
							<CustomSelect
								id="edit_project_category"
								name="category"
								bind:value={editCategory}
								options={categoryOptions}
								searchable={true}
								placeholder="Pilih kategori proyek..."
							/>
						</div>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="edit_year" label="Tahun Pembuatan" name="year">
							<Input id="edit_year" name="year" value={selectedEditProject.year} />
						</FormField>

						<FormField id="edit_sortOrder" label="Urutan Tampil (Sort Order)" name="sortOrder">
							<Input
								id="edit_sortOrder"
								name="sortOrder"
								type="number"
								value={selectedEditProject.sortOrder}
							/>
						</FormField>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="edit_title" label="Judul Proyek" name="title" required>
							<Input id="edit_title" name="title" value={selectedEditProject.title} required />
						</FormField>

						<FormField id="edit_slug" label="Slug URL" name="slug" required>
							<Input id="edit_slug" name="slug" value={selectedEditProject.slug} required />
						</FormField>
					</div>

					<FormField
						id="edit_summary"
						label="Deskripsi &amp; Pain Point Pengguna (Summary)"
						name="summary"
					>
						<Textarea
							id="edit_summary"
							name="summary"
							rows={4}
							value={selectedEditProject.summary}
						/>
					</FormField>

					<!-- Image / Thumbnail with Instant Upload & Live Preview -->
					<ImageUploadInput
						id="edit_thumbnailUrl"
						name="thumbnailUrl"
						bind:value={editThumbnailUrl}
						label="Thumbnail / Cover Proyek"
					/>

					<!-- Multi-Image Documentation Carousel Gallery -->
					<GalleryUploadInput
						name="gallery"
						label="Galeri Dokumentasi Proyek (Carousel Client)"
						bind:items={editGallery}
						currentCoverUrl={editThumbnailUrl}
						onSetCover={(coverUrl) => (editThumbnailUrl = coverUrl)}
					/>

					<!-- Multi-Select Tech Stacks Dropdown -->
					<div class="flex flex-col gap-1.5">
						<label for="edit_project_stack" class="text-xs font-semibold text-ink">
							Teknologi yang Digunakan (Tech Stacks)
						</label>
						<CustomSelect
							id="edit_project_stack"
							name="stack"
							bind:value={editSelectedStacks}
							options={techStackOptions}
							multiple={true}
							searchable={true}
							placeholder="Pilih teknologi yang digunakan..."
						/>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="edit_demoUrl" label="URL Demo Publik" name="demoUrl">
							<Input id="edit_demoUrl" name="demoUrl" value={selectedEditProject.demoUrl} />
						</FormField>

						<FormField id="edit_githubUrl" label="URL GitHub Repository" name="githubUrl">
							<Input id="edit_githubUrl" name="githubUrl" value={selectedEditProject.githubUrl} />
						</FormField>
					</div>

					<!-- Problem Statement -->
					<FormField id="edit_problem" label="Tantangan / Masalah (Problem)" name="problem">
						<Textarea
							id="edit_problem"
							name="problem"
							rows={4}
							value={selectedEditProject.problem}
						/>
					</FormField>

					<!-- Solution Steps (Daftar Opsi Dinamis: Tambah, Ubah, Hapus) -->
					<StringListInput
						name="solution"
						label="Solusi Teknis &amp; Arsitektur"
						bind:items={editSolution}
						placeholder="Contoh: Implementasi Clean Architecture, Redis Caching..."
						addButtonLabel="Tambah Poin Solusi"
					/>

					<!-- Key Highlights (Pasangan Nomor/Label) -->
					<ValueLabelListInput
						name="features"
						label="Sorotan Utama (Key Highlights)"
						bind:items={editFeatures}
						valuePlaceholder="01, 02..."
						labelPlaceholder="Sorotan fitur/arsitektur utama..."
						addButtonLabel="Tambah Sorotan Utama"
					/>

					<!-- KPIs / Impact Metrics (Pasangan Nilai & Keterangan) -->
					<ValueLabelListInput
						name="kpis"
						label="Hasil / Dampak Metrik (KPIs)"
						bind:items={editKpis}
						valuePlaceholder="0,8 dtk, 99.9%..."
						labelPlaceholder="Rata-rata waktu checkout, Uptime..."
						addButtonLabel="Tambah Metrik KPI"
					/>

					<!-- Selected Project Checkbox -->
					<div class="flex flex-col gap-1 border border-line-soft bg-surface-2/40 p-3">
						<div class="flex items-center gap-2">
							<input
								id="edit_selected"
								name="selected"
								type="checkbox"
								value="true"
								checked={selectedEditProject.selected}
								class="size-4 border-line bg-surface-2 text-ink"
							/>
							<label for="edit_selected" class="cursor-pointer text-xs text-ink">
								Tampilkan sebagai <strong>Selected Project</strong> di beranda &amp; halaman CV
							</label>
						</div>
						{#if isLastSelectedInLang(selectedEditProject)}
							<p class="text-[11px] text-amber-300">
								Satu-satunya Selected Project untuk bahasa {selectedEditProject.lang} — pilih proyek
								lain terlebih dahulu sebelum menonaktifkan.
							</p>
						{/if}
					</div>
				</div>

				<div
					class="flex flex-shrink-0 items-center justify-end gap-3 border-t border-line bg-surface px-6 py-4"
				>
					<Button type="button" variant="outline" onclick={closeEditModal}>Batal</Button>
					<Button type="submit" disabled={isSubmitting} class="disabled:opacity-50">
						{#if isSubmitting}
							<Spinner size={14} class="mr-1.5" />
							<span>Menyimpan...</span>
						{:else}
							<Icon name="check" size={16} class="mr-1.5" />
							<span>Simpan Perubahan</span>
						{/if}
					</Button>
				</div>
			</form>
		</div>
	</div>
{/if}

<AdminProjectImportModal
	bind:open={showImportModal}
	existingSlugs={existingProjectSlugs}
	{registeredStackSlugs}
	{registeredCategorySlugs}
/>

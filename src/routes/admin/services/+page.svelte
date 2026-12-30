<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { ActionData, PageData } from './$types';
	import type { GalleryMediaItem } from '$lib/data';
	import type { ServiceRecord } from '$lib/modules/services';
	import { DataTable } from '$lib/components/organisms';
	import {
		BulkActionBar,
		CustomSelect,
		GalleryUploadInput,
		ImageUploadInput,
		PaginationControl,
		StringListInput,
		createBulkSelection,
		executeBulkDeleteRequest,
		requestConfirm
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
	let selectedEditService = $state<ServiceRecord | null>(null);
	let isSubmitting = $state(false);

	// Create form reactive states for CustomSelect & StringListInput
	let createLanguage = $state('EN');
	let createSelectedStacks = $state<string[]>([]);
	let createThumbnailUrl = $state('');
	let createGallery = $state<GalleryMediaItem[]>([]);
	let createDeliverables = $state<string[]>([]);
	let createFeatures = $state<string[]>([]);

	// Edit form reactive states
	let editSelectedStacks = $state<string[]>([]);
	let editThumbnailUrl = $state('');
	let editGallery = $state<GalleryMediaItem[]>([]);
	let editDeliverables = $state<string[]>([]);
	let editFeatures = $state<string[]>([]);

	let currentPage = $state(1);
	const pageSize = 8;
	const totalPages = $derived(Math.max(1, Math.ceil(data.services.length / pageSize)));
	const paginatedServices = $derived(
		data.services.slice((currentPage - 1) * pageSize, currentPage * pageSize)
	);
	const visibleServiceIds = $derived(paginatedServices.map((serviceItem) => serviceItem.id));

	const selection = createBulkSelection();
	let isBulkDeleting = $state(false);
	let bulkFeedback = $state<{ type: 'success' | 'error'; message: string } | null>(null);

	async function handleBulkDelete(): Promise<void> {
		if (selection.count === 0) return;
		const confirmed = await requestConfirm({
			title: `Hapus ${selection.count} layanan?`,
			message: `${selection.count} layanan terpilih akan dihapus (soft delete).`,
			confirmLabel: 'Hapus',
			cancelLabel: 'Batal'
		});
		if (!confirmed) return;

		isBulkDeleting = true;
		bulkFeedback = null;
		try {
			const result = await executeBulkDeleteRequest('/api/admin/services/bulk-delete', {
				ids: selection.selectedIds
			});
			if (!result.ok) {
				throw new Error(result.message || 'Gagal menghapus layanan terpilih.');
			}
			bulkFeedback = {
				type: 'success',
				message: `${result.deletedCount ?? selection.count} layanan berhasil dihapus.`
			};
			selection.clear();
			await invalidateAll();
		} catch (errorInstance: unknown) {
			bulkFeedback = {
				type: 'error',
				message:
					errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus layanan.'
			};
		} finally {
			isBulkDeleting = false;
		}
	}

	const languageOptions = [
		{ value: 'EN', label: 'English (EN)' },
		{ value: 'ID', label: 'Indonesia (ID)' }
	];

	const techStackOptions = $derived(
		data.techStacks.map((techItem) => ({
			value: techItem.slug,
			label: techItem.name,
			badge: techItem.role || undefined
		}))
	);

	function openCreateModal(): void {
		createLanguage = 'EN';
		createSelectedStacks = [];
		createThumbnailUrl = '';
		createGallery = [];
		createDeliverables = [];
		createFeatures = [];
		showCreateModal = true;
	}

	function closeCreateModal(): void {
		showCreateModal = false;
	}

	function openEditModal(serviceRecord: ServiceRecord): void {
		selectedEditService = serviceRecord;
		editSelectedStacks = serviceRecord.stack ? [...serviceRecord.stack] : [];
		editThumbnailUrl = serviceRecord.thumbnailUrl || '';
		editGallery = serviceRecord.gallery
			? serviceRecord.gallery.map((galleryItem) => ({ ...galleryItem }))
			: [];
		editDeliverables = serviceRecord.deliverables ? [...serviceRecord.deliverables] : [];
		editFeatures = serviceRecord.features
			? serviceRecord.features.map((item) => (typeof item === 'string' ? item : item.label))
			: [];
	}

	function closeEditModal(): void {
		selectedEditService = null;
	}
</script>

<svelte:head>
	<title>Services CMS — rizzzdev</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<!-- Page Header in Content Container -->
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-ink">Layanan (Services)</h1>
			<p class="mt-1 text-xs text-ink-mute">
				Kelola daftar penawaran layanan profesional per bahasa (EN/ID). Otomatis dibuat dalam 2 bahasa.
			</p>
		</div>
		<Button variant="solid" onclick={openCreateModal} class="h-9 px-4 text-xs font-semibold">
			<Icon name="add" size={16} class="mr-1.5" />
			<span>Tambah Layanan</span>
		</Button>
	</div>

	<!-- Filter Language Tabs -->
	<div class="border-line/60 flex items-center gap-2 border-b pb-3">
		<span class="text-xs font-medium text-ink-mute">Bahasa:</span>
		<a
			href={resolve('/admin/services')}
			class="px-3 py-1 text-xs font-medium transition-colors {data.currentLanguage === 'ALL'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			Semua ({data.languageCounts.total})
		</a>
		<a
			href={resolve('/admin/services?lang=EN')}
			class="px-3 py-1 text-xs font-medium transition-colors {data.currentLanguage === 'EN'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			English (EN) ({data.languageCounts.en})
		</a>
		<a
			href={resolve('/admin/services?lang=ID')}
			class="px-3 py-1 text-xs font-medium transition-colors {data.currentLanguage === 'ID'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			Indonesia (ID) ({data.languageCounts.id})
		</a>
	</div>

	<!-- Feedback Alert -->
	{#if bulkFeedback}
		<div
			class="border p-4 text-xs {bulkFeedback.type === 'error'
				? 'border-red-500/30 bg-red-500/10 text-red-400'
				: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'}"
		>
			{bulkFeedback.type === 'error' ? '✕' : '✓'} {bulkFeedback.message}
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
		itemLabel="layanan"
		ondelete={() => void handleBulkDelete()}
		onclear={() => selection.clear()}
	/>

	<!-- Services Data Table with Smart Pagination -->
	<DataTable
		items={paginatedServices}
		emptyTitle="Belum Ada Layanan"
		emptyDescription="Belum ada penawaran layanan yang tersimpan di database."
		emptyIcon="design_services"
	>
		{#snippet header()}
			<tr>
				<th class="w-10 px-4 py-3">
					<TriStateCheckbox
						checked={selection.isAllVisibleSelected(visibleServiceIds)}
						indeterminate={selection.isSomeVisibleSelected(visibleServiceIds)}
						ariaLabel="Pilih semua layanan di halaman ini"
						onchange={() => selection.toggleAllVisible(visibleServiceIds)}
					/>
				</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Media</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">No</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Bahasa</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Judul &amp; Ringkasan</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Slug</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Diperbarui</th>
				<th class="px-4 py-3 text-right text-xs font-semibold uppercase text-ink-mute">Aksi</th>
			</tr>
		{/snippet}

		{#snippet row(serviceRecord)}
			{@const previewThumb =
				serviceRecord.thumbnailUrl || serviceRecord.gallery[0]?.url || ''}
			<tr class="transition-colors hover:bg-surface-2/50 {selection.has(serviceRecord.id) ? 'bg-surface-2/70' : ''}">
				<td class="w-10 px-4 py-3">
					<TriStateCheckbox
						checked={selection.has(serviceRecord.id)}
						ariaLabel={`Pilih layanan ${serviceRecord.title}`}
						onchange={() => selection.toggleOne(serviceRecord.id)}
					/>
				</td>
				<td class="px-4 py-3">
					<div class="flex items-center gap-2">
						<div class="h-9 w-14 overflow-hidden border border-line bg-surface-2">
							{#if previewThumb}
								<img
									src={previewThumb}
									alt={serviceRecord.title}
									loading="lazy"
									class="size-full object-cover"
								/>
							{:else}
								<div class="flex size-full items-center justify-center text-ink-faint">
									<Icon name="image" size={14} />
								</div>
							{/if}
						</div>
						{#if serviceRecord.gallery.length > 0}
							<span class="font-mono text-[10px] text-ink-mute">
								+{serviceRecord.gallery.length}
							</span>
						{/if}
					</div>
				</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">
					{serviceRecord.num || serviceRecord.sortOrder}
				</td>
				<td class="px-4 py-3">
					<Badge variant="outline" class="font-mono text-[10px] uppercase">
						{serviceRecord.lang}
					</Badge>
				</td>
				<td class="px-4 py-3">
					<div class="flex flex-col">
						<span class="font-semibold text-ink">{serviceRecord.title}</span>
						<span class="max-w-md truncate text-xs text-ink-mute">
							{serviceRecord.tagline || serviceRecord.blurb}
						</span>
					</div>
				</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">/{serviceRecord.slug}</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">
					{formatToWIB(serviceRecord.updatedAt)}
				</td>
				<td class="px-4 py-3 text-right">
					<div class="flex items-center justify-end gap-1">
						<!-- Tombol Update / Edit Data -->
						<Button
							type="button"
							variant="ghost"
							onclick={() => openEditModal(serviceRecord)}
							ariaLabel="Ubah layanan"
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
							<input type="hidden" name="serviceId" value={serviceRecord.id} />
							<Button
								type="submit"
								variant="ghost"
								disabled={isSubmitting}
								ariaLabel="Hapus layanan"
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
				totalItems={data.services.length}
				{pageSize}
				onpagechange={(targetPageNumber) => {
					currentPage = targetPageNumber;
					selection.clear();
				}}
			/>
		{/snippet}
	</DataTable>
</div>

<!-- Modal Dialog Create Service (Scrollable on small screens) -->
{#if showCreateModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto">
		<div class="card my-auto flex max-h-[90dvh] w-full max-w-2xl flex-col border border-line bg-surface shadow-2xl overflow-hidden">
			<div class="flex-shrink-0 border-b border-line px-6 py-4 flex items-start justify-between bg-surface">
				<div>
					<h3 class="text-lg font-bold text-ink">Tambah Layanan Baru</h3>
					<p class="mt-0.5 text-xs text-ink-mute">
						Definisikan layanan baru. Otomatis dibuatkan draf dalam 2 bahasa (EN &amp; ID) sekaligus.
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
				<div class="flex-1 overflow-y-auto p-6 space-y-4">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<div class="flex flex-col gap-1.5">
							<label for="create_lang" class="text-xs font-semibold text-ink">Bahasa Utama</label>
							<CustomSelect
								id="create_lang"
								name="lang"
								bind:value={createLanguage}
								options={languageOptions}
								searchable={false}
							/>
						</div>

						<FormField id="num" label="Nomor Urut (01, 02)" name="num">
							<Input id="num" name="num" placeholder="01" />
						</FormField>

						<FormField id="sortOrder" label="Sort Order" name="sortOrder">
							<Input id="sortOrder" name="sortOrder" type="number" placeholder="1" value={1} />
						</FormField>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="title" label="Judul Layanan" name="title" required>
							<Input id="title" name="title" placeholder="Contoh: Custom Web Applications" required />
						</FormField>

						<FormField id="slug" label="Slug URL" name="slug" required>
							<Input id="slug" name="slug" placeholder="custom-web-applications" required />
						</FormField>
					</div>

					<FormField id="tagline" label="Tagline Singkat" name="tagline">
						<Input id="tagline" name="tagline" placeholder="Ringkasan 1 kalimat menarik" />
					</FormField>

					<FormField id="blurb" label="Deskripsi (Blurb)" name="blurb">
						<Textarea
							id="blurb"
							name="blurb"
							rows={3}
							placeholder="Penjelasan ruang lingkup layanan profesional ini..."
						/>
					</FormField>

					<!-- Image / Icon with Instant Upload & Live Preview -->
					<ImageUploadInput
						id="thumbnailUrl"
						name="thumbnailUrl"
						bind:value={createThumbnailUrl}
						label="Thumbnail / Icon Layanan"
						placeholder="https://... atau klik Upload"
					/>

					<!-- Multi-Image Gallery untuk Services -->
					<GalleryUploadInput
						name="gallery"
						label="Galeri Visual Layanan (Multi-Gambar)"
						bind:items={createGallery}
						currentCoverUrl={createThumbnailUrl}
						onSetCover={(coverUrl) => (createThumbnailUrl = coverUrl)}
					/>

					<!-- Multi-Select Tech Stacks Dropdown -->
					<div class="flex flex-col gap-1.5">
						<label for="create_stack" class="text-xs font-semibold text-ink">
							Teknologi Terkait (Tech Stacks)
						</label>
						<CustomSelect
							id="create_stack"
							name="stack"
							bind:value={createSelectedStacks}
							options={techStackOptions}
							multiple={true}
							searchable={true}
							placeholder="Pilih teknologi yang relevan..."
						/>
					</div>

					<!-- Deliverables (Daftar Opsi Dinamis: Tambah, Ubah, Hapus) -->
					<StringListInput
						name="deliverables"
						label="Deliverables (Keluaran yang Diterima Klien)"
						bind:items={createDeliverables}
						placeholder="Contoh: Figma Design System, Source Code Git..."
						addButtonLabel="Tambah Deliverable"
					/>

					<!-- Fitur / Keunggulan (Daftar Opsi Dinamis: Tambah, Ubah, Hapus) -->
					<StringListInput
						name="features"
						label="Fitur &amp; Keunggulan Layanan"
						bind:items={createFeatures}
						placeholder="Contoh: High Availability, Automated CI/CD..."
						addButtonLabel="Tambah Fitur"
					/>
				</div>

				<div class="flex-shrink-0 border-t border-line px-6 py-4 flex items-center justify-end gap-3 bg-surface">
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

<!-- Modal Dialog Edit Service (Scrollable on small screens) -->
{#if selectedEditService}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto">
		<div class="card my-auto flex max-h-[90dvh] w-full max-w-2xl flex-col border border-line bg-surface shadow-2xl overflow-hidden">
			<div class="flex-shrink-0 border-b border-line px-6 py-4 flex items-start justify-between bg-surface">
				<div>
					<h3 class="text-lg font-bold text-ink">Edit Layanan</h3>
					<p class="mt-0.5 text-xs text-ink-mute">
						Perbarui rincian layanan ({selectedEditService.lang}) — {selectedEditService.title}.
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
						selectedEditService = null;
					};
				}}
				class="flex flex-1 flex-col overflow-hidden"
			>
				<input type="hidden" name="serviceId" value={selectedEditService.id} />

				<div class="flex-1 overflow-y-auto p-6 space-y-4">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<FormField id="edit_lang" label="Bahasa" name="lang">
							<Input id="edit_lang" name="lang" value={selectedEditService.lang} disabled />
						</FormField>

						<FormField id="edit_num" label="Nomor Urut (01, 02)" name="num">
							<Input
								id="edit_num"
								name="num"
								value={selectedEditService.num}
								placeholder="01"
							/>
						</FormField>

						<FormField id="edit_sortOrder" label="Sort Order" name="sortOrder">
							<Input
								id="edit_sortOrder"
								name="sortOrder"
								type="number"
								value={selectedEditService.sortOrder}
							/>
						</FormField>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="edit_title" label="Judul Layanan" name="title" required>
							<Input
								id="edit_title"
								name="title"
								value={selectedEditService.title}
								required
							/>
						</FormField>

						<FormField id="edit_slug" label="Slug URL" name="slug" required>
							<Input
								id="edit_slug"
								name="slug"
								value={selectedEditService.slug}
								required
							/>
						</FormField>
					</div>

					<FormField id="edit_tagline" label="Tagline Singkat" name="tagline">
						<Input
							id="edit_tagline"
							name="tagline"
							value={selectedEditService.tagline}
						/>
					</FormField>

					<FormField id="edit_blurb" label="Deskripsi (Blurb)" name="blurb">
						<Textarea
							id="edit_blurb"
							name="blurb"
							rows={3}
							value={selectedEditService.blurb}
						/>
					</FormField>

					<!-- Image / Icon with Instant Upload & Live Preview -->
					<ImageUploadInput
						id="edit_thumbnailUrl"
						name="thumbnailUrl"
						bind:value={editThumbnailUrl}
						label="Thumbnail / Icon Layanan"
					/>

					<!-- Multi-Image Gallery untuk Services -->
					<GalleryUploadInput
						name="gallery"
						label="Galeri Visual Layanan (Multi-Gambar)"
						bind:items={editGallery}
						currentCoverUrl={editThumbnailUrl}
						onSetCover={(coverUrl) => (editThumbnailUrl = coverUrl)}
					/>

					<!-- Multi-Select Tech Stacks Dropdown -->
					<div class="flex flex-col gap-1.5">
						<label for="edit_stack" class="text-xs font-semibold text-ink">
							Teknologi Terkait (Tech Stacks)
						</label>
						<CustomSelect
							id="edit_stack"
							name="stack"
							bind:value={editSelectedStacks}
							options={techStackOptions}
							multiple={true}
							searchable={true}
							placeholder="Pilih teknologi yang relevan..."
						/>
					</div>

					<!-- Deliverables (Daftar Opsi Dinamis: Tambah, Ubah, Hapus) -->
					<StringListInput
						name="deliverables"
						label="Deliverables (Keluaran yang Diterima Klien)"
						bind:items={editDeliverables}
						placeholder="Contoh: Figma Design System, Source Code Git..."
						addButtonLabel="Tambah Deliverable"
					/>

					<!-- Fitur / Keunggulan (Daftar Opsi Dinamis: Tambah, Ubah, Hapus) -->
					<StringListInput
						name="features"
						label="Fitur &amp; Keunggulan Layanan"
						bind:items={editFeatures}
						placeholder="Contoh: High Availability, Automated CI/CD..."
						addButtonLabel="Tambah Fitur"
					/>
				</div>

				<div class="flex-shrink-0 border-t border-line px-6 py-4 flex items-center justify-end gap-3 bg-surface">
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

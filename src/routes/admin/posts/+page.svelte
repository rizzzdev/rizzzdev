<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { ActionData, PageData } from './$types';
	import type { PostRecord } from '$lib/modules/posts';
	import { DataTable } from '$lib/components/organisms';
	import {
		BulkActionBar,
		CustomSelect,
		ImageUploadInput,
		MarkdownArticle,
		MediaLibraryPicker,
		PaginationControl,
		ValueLabelListInput,
		createBulkSelection,
		executeBulkDeleteRequest,
		requestConfirm,
		type ValueLabelItem
	} from '$lib/components/molecules';
	import type { MediaAssetWithUsage } from '$lib/modules/media';
	import {
		buildMarkdownImageSnippet,
		slugifyPostTitle,
		splitMarkdownBlocks
	} from '$lib/features/blog';
	import { extractFirstMarkdownImageUrl } from '$lib/data';
	import { uploadImageFile } from '$lib/features/media';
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
	let selectedEditPost = $state<PostRecord | null>(null);
	let isSubmitting = $state(false);

	// Create form reactive state
	let createLanguage = $state('EN');
	let createStatus = $state('PUBLISHED');
	let createCategory = $state('');
	let createTitle = $state('');
	let createSlug = $state('');
	let isCreateSlugCustomized = $state(false);
	let createBodyText = $state('');
	let createEditorTab = $state<'write' | 'preview'>('write');
	let createThumbnailUrl = $state('');
	let createRelated = $state<string[]>([]);
	let createFaq = $state<ValueLabelItem[]>([]);
	let isMarkdownPickerOpen = $state(false);
	let markdownPickerTarget = $state<'create' | 'edit'>('create');
	let isUploadingInlineImage = $state(false);
	let inlineUploadError = $state('');

	// Edit form reactive state
	let editCategory = $state('');
	let editStatus = $state('PUBLISHED');
	let editBodyText = $state('');
	let editEditorTab = $state<'write' | 'preview'>('write');
	let editThumbnailUrl = $state('');
	let editRelated = $state<string[]>([]);
	let editFaq = $state<ValueLabelItem[]>([]);

	const createPreviewParagraphs = $derived(splitMarkdownBlocks(createBodyText));
	const editPreviewParagraphs = $derived(splitMarkdownBlocks(editBodyText));

	let currentPage = $state(1);
	const pageSize = 8;
	const totalPages = $derived(Math.max(1, Math.ceil(data.posts.length / pageSize)));
	const paginatedPosts = $derived(
		data.posts.slice((currentPage - 1) * pageSize, currentPage * pageSize)
	);
	const visiblePostIds = $derived(paginatedPosts.map((postItem) => postItem.id));

	const selection = createBulkSelection();
	let isBulkDeleting = $state(false);
	let bulkFeedback = $state<{ type: 'success' | 'error'; message: string } | null>(null);

	async function handleBulkDelete(): Promise<void> {
		if (selection.count === 0) return;
		const confirmed = await requestConfirm({
			title: `Hapus ${selection.count} artikel?`,
			message: `${selection.count} artikel terpilih akan dihapus (soft delete).`,
			confirmLabel: 'Hapus',
			cancelLabel: 'Batal'
		});
		if (!confirmed) return;

		isBulkDeleting = true;
		bulkFeedback = null;
		try {
			const result = await executeBulkDeleteRequest('/api/admin/posts/bulk-delete', {
				ids: selection.selectedIds
			});
			if (!result.ok) {
				throw new Error(result.message || 'Gagal menghapus artikel terpilih.');
			}
			bulkFeedback = {
				type: 'success',
				message: `${result.deletedCount ?? selection.count} artikel berhasil dihapus.`
			};
			selection.clear();
			await invalidateAll();
		} catch (errorInstance: unknown) {
			bulkFeedback = {
				type: 'error',
				message:
					errorInstance instanceof Error ? errorInstance.message : 'Gagal menghapus artikel.'
			};
		} finally {
			isBulkDeleting = false;
		}
	}

	const languageOptions = [
		{ value: 'EN', label: 'English (EN)' },
		{ value: 'ID', label: 'Indonesia (ID)' }
	];

	const statusOptions = [
		{ value: 'PUBLISHED', label: 'Published (Publik)' },
		{ value: 'DRAFT', label: 'Draft (Tersembunyi)' }
	];

	const categoryOptions = $derived(
		data.categories.map((categoryItem) => ({
			value: categoryItem.slug,
			label: categoryItem.name
		}))
	);

	const createRelatedOptions = $derived(
		data.relatedPostOptions
			.filter((optionItem) => optionItem.lang === createLanguage)
			.map((optionItem) => ({
				value: optionItem.value,
				label: optionItem.label,
				badge: optionItem.badge
			}))
	);

	const editRelatedOptions = $derived(
		selectedEditPost
			? data.relatedPostOptions
					.filter(
						(optionItem) =>
							optionItem.lang === selectedEditPost?.lang &&
							optionItem.value !== selectedEditPost?.slug
					)
					.map((optionItem) => ({
						value: optionItem.value,
						label: optionItem.label,
						badge: optionItem.badge
					}))
			: []
	);

	function openCreateModal(): void {
		createLanguage = 'EN';
		createStatus = 'PUBLISHED';
		createCategory = data.categories[0]?.slug ?? '';
		createTitle = '';
		createSlug = '';
		isCreateSlugCustomized = false;
		createBodyText = '';
		createEditorTab = 'write';
		createThumbnailUrl = '';
		createRelated = [];
		createFaq = [];
		showCreateModal = true;
	}

	function handleCreateTitleInput(inputEvent: Event): void {
		const nextTitle = (inputEvent.target as HTMLInputElement).value;
		createTitle = nextTitle;
		if (!isCreateSlugCustomized) {
			createSlug = slugifyPostTitle(nextTitle);
		}
	}

	function handleCreateSlugInput(inputEvent: Event): void {
		createSlug = (inputEvent.target as HTMLInputElement).value;
		isCreateSlugCustomized = createSlug.trim().length > 0;
	}

	function closeCreateModal(): void {
		showCreateModal = false;
	}

	function openEditModal(postRecord: PostRecord): void {
		selectedEditPost = postRecord;
		editCategory = postRecord.category || '';
		editStatus = postRecord.status || 'PUBLISHED';
		editBodyText = postRecord.body ? postRecord.body.join('\n\n') : '';
		editEditorTab = 'write';
		editThumbnailUrl = postRecord.thumbnailUrl || '';
		editRelated = [...(postRecord.related ?? [])];
		editFaq = (postRecord.faq ?? []).map((faqItem) => ({
			value: faqItem.q,
			label: faqItem.a
		}));
	}

	function closeEditModal(): void {
		selectedEditPost = null;
	}

	function openMarkdownImagePicker(targetModal: 'create' | 'edit'): void {
		markdownPickerTarget = targetModal;
		isMarkdownPickerOpen = true;
	}

	function handleMarkdownImageSelected(selectedAssets: MediaAssetWithUsage[]): void {
		const chosenAsset = selectedAssets[0];
		if (!chosenAsset) {
			return;
		}
		const markdownSnippet = buildMarkdownImageSnippet(
			chosenAsset.url,
			chosenAsset.defaultAlt || chosenAsset.filename,
			chosenAsset.defaultAlt || undefined
		);
		insertSnippetIntoBody(markdownPickerTarget, markdownSnippet);
	}

	function insertSnippetIntoBody(targetModal: 'create' | 'edit', snippetText: string): void {
		if (targetModal === 'create') {
			createBodyText = createBodyText.trim()
				? `${createBodyText.trimEnd()}\n\n${snippetText}\n`
				: `${snippetText}\n`;
			createEditorTab = 'write';
		} else {
			editBodyText = editBodyText.trim()
				? `${editBodyText.trimEnd()}\n\n${snippetText}\n`
				: `${snippetText}\n`;
			editEditorTab = 'write';
		}
	}

	async function uploadAndInsertInlineImage(
		targetModal: 'create' | 'edit',
		imageFile: File
	): Promise<void> {
		if (!imageFile.type.startsWith('image/')) {
			return;
		}
		isUploadingInlineImage = true;
		inlineUploadError = '';
		try {
			const uploadedResult = await uploadImageFile(imageFile);
			const altLabel = uploadedResult.asset?.defaultAlt || imageFile.name.replace(/\.[^.]+$/, '');
			const markdownSnippet = buildMarkdownImageSnippet(uploadedResult.url, altLabel, altLabel);
			insertSnippetIntoBody(targetModal, markdownSnippet);
		} catch (errorInstance: unknown) {
			inlineUploadError =
				errorInstance instanceof Error ? errorInstance.message : 'Gagal menyisipkan gambar.';
		} finally {
			isUploadingInlineImage = false;
		}
	}

	async function handleMarkdownPaste(
		targetModal: 'create' | 'edit',
		clipboardEvent: ClipboardEvent
	): Promise<void> {
		const clipboardItems = clipboardEvent.clipboardData?.items;
		if (!clipboardItems) {
			return;
		}
		for (const clipboardItem of Array.from(clipboardItems)) {
			if (clipboardItem.type.startsWith('image/')) {
				const pastedFile = clipboardItem.getAsFile();
				if (pastedFile) {
					clipboardEvent.preventDefault();
					await uploadAndInsertInlineImage(targetModal, pastedFile);
					return;
				}
			}
		}
	}

	async function handleMarkdownDrop(
		targetModal: 'create' | 'edit',
		dragEvent: DragEvent
	): Promise<void> {
		const droppedFile = dragEvent.dataTransfer?.files?.[0];
		if (droppedFile && droppedFile.type.startsWith('image/')) {
			dragEvent.preventDefault();
			await uploadAndInsertInlineImage(targetModal, droppedFile);
		}
	}
</script>

<svelte:head>
	<title>Blog Posts CMS — rizzzdev</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<!-- Page Header in Content Container -->
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-ink">Artikel (Blog Posts)</h1>
			<p class="mt-1 text-xs text-ink-mute">
				Kelola daftar artikel blog, tutorial, dan insight teknologi per bahasa (EN/ID). Otomatis
				dibuat dalam 2 bahasa.
			</p>
		</div>
		<Button variant="solid" onclick={openCreateModal} class="h-9 px-4 text-xs font-semibold">
			<Icon name="add" size={16} class="mr-1.5" />
			<span>Tulis Artikel</span>
		</Button>
	</div>

	<!-- Filter Language & Category Tabs -->
	<div class="flex flex-wrap items-center justify-between gap-4 border-b border-line/60 pb-3">
		<div class="flex items-center gap-2">
			<span class="text-xs font-medium text-ink-mute">Bahasa:</span>
			<a
				href={resolve('/admin/posts')}
				class="px-3 py-1 text-xs font-medium transition-colors {data.currentLanguage === 'ALL'
					? 'bg-ink font-semibold text-base'
					: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
			>
				Semua ({data.languageCounts.total})
			</a>
			<a
				href={resolve('/admin/posts?lang=EN')}
				class="px-3 py-1 text-xs font-medium transition-colors {data.currentLanguage === 'EN'
					? 'bg-ink font-semibold text-base'
					: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
			>
				English (EN) ({data.languageCounts.en})
			</a>
			<a
				href={resolve('/admin/posts?lang=ID')}
				class="px-3 py-1 text-xs font-medium transition-colors {data.currentLanguage === 'ID'
					? 'bg-ink font-semibold text-base'
					: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
			>
				Indonesia (ID) ({data.languageCounts.id})
			</a>
		</div>

		<div class="flex items-center gap-2">
			<span class="text-xs font-medium text-ink-mute">Status:</span>
			<a
				href={resolve('/admin/posts')}
				class="px-2.5 py-1 text-xs transition-colors {data.currentStatus === 'ALL'
					? 'bg-surface-2 font-semibold text-ink'
					: 'text-ink-mute hover:text-ink'}"
			>
				Semua ({data.statusCounts.all})
			</a>
			<a
				href={resolve('/admin/posts?status=PUBLISHED')}
				class="px-2.5 py-1 text-xs transition-colors {data.currentStatus === 'PUBLISHED'
					? 'bg-surface-2 font-semibold text-ink'
					: 'text-ink-mute hover:text-ink'}"
			>
				Published ({data.statusCounts.published})
			</a>
			<a
				href={resolve('/admin/posts?status=DRAFT')}
				class="px-2.5 py-1 text-xs transition-colors {data.currentStatus === 'DRAFT'
					? 'bg-surface-2 font-semibold text-ink'
					: 'text-ink-mute hover:text-ink'}"
			>
				Draft ({data.statusCounts.draft})
			</a>
		</div>

		{#if data.categories.length > 0}
			<div class="flex items-center gap-2">
				<span class="text-xs font-medium text-ink-mute">Kategori:</span>
				<a
					href={resolve('/admin/posts')}
					class="px-2.5 py-1 text-xs transition-colors {data.currentCategory === 'ALL'
						? 'bg-surface-2 font-semibold text-ink'
						: 'text-ink-mute hover:text-ink'}"
				>
					Semua ({data.categoryCounts.all})
				</a>
				{#each data.categories as categoryItem (categoryItem.slug)}
					<a
						href={resolve(`/admin/posts?category=${categoryItem.slug}`)}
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
		itemLabel="artikel"
		ondelete={() => void handleBulkDelete()}
		onclear={() => selection.clear()}
	/>

	<!-- Posts Data Table with Smart Pagination -->
	<DataTable
		items={paginatedPosts}
		emptyTitle="Belum Ada Artikel"
		emptyDescription="Belum ada artikel blog yang diterbitkan."
		emptyIcon="article"
	>
		{#snippet header()}
			<tr>
				<th class="w-10 px-4 py-3">
					<TriStateCheckbox
						checked={selection.isAllVisibleSelected(visiblePostIds)}
						indeterminate={selection.isSomeVisibleSelected(visiblePostIds)}
						ariaLabel="Pilih semua artikel di halaman ini"
						onchange={() => selection.toggleAllVisible(visiblePostIds)}
					/>
				</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Cover</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Bahasa</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Status</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Tanggal</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Judul &amp; Kategori</th
				>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Slug</th>
				<th class="px-4 py-3 text-xs font-semibold text-ink-mute uppercase">Diperbarui</th>
				<th class="px-4 py-3 text-right text-xs font-semibold text-ink-mute uppercase">Aksi</th>
			</tr>
		{/snippet}

		{#snippet row(postRecord)}
			{@const previewThumb =
				postRecord.thumbnailUrl || extractFirstMarkdownImageUrl(postRecord.body)}
			<tr class="transition-colors hover:bg-surface-2/50 {selection.has(postRecord.id) ? 'bg-surface-2/70' : ''}">
				<td class="w-10 px-4 py-3">
					<TriStateCheckbox
						checked={selection.has(postRecord.id)}
						ariaLabel={`Pilih artikel ${postRecord.title}`}
						onchange={() => selection.toggleOne(postRecord.id)}
					/>
				</td>
				<td class="px-4 py-3">
					<div class="h-9 w-14 overflow-hidden border border-line bg-surface-2">
						{#if previewThumb}
							<img
								src={previewThumb}
								alt={postRecord.title}
								loading="lazy"
								class="size-full object-cover"
							/>
						{:else}
							<div class="flex size-full items-center justify-center text-ink-faint">
								<Icon name="image" size={14} />
							</div>
						{/if}
					</div>
				</td>
				<td class="px-4 py-3">
					<Badge variant="outline" class="font-mono text-[10px] uppercase">
						{postRecord.lang}
					</Badge>
				</td>
				<td class="px-4 py-3">
					<form
						method="POST"
						action="?/toggleStatus"
						use:enhance={() => {
							isSubmitting = true;
							return async ({ update }) => {
								await update();
								isSubmitting = false;
							};
						}}
					>
						<input type="hidden" name="postId" value={postRecord.id} />
						<button
							type="submit"
							disabled={isSubmitting}
							title={postRecord.status === 'PUBLISHED'
								? 'Klik untuk ubah ke DRAFT'
								: 'Klik untuk PUBLISH'}
							class="border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase transition-colors disabled:opacity-50 {postRecord.status ===
							'PUBLISHED'
								? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
								: 'border-amber-500/40 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'}"
						>
							{postRecord.status}
						</button>
					</form>
				</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">{postRecord.date || '—'}</td>
				<td class="px-4 py-3">
					<div class="flex flex-col">
						<div class="flex items-center gap-2">
							<span class="font-semibold text-ink">{postRecord.title}</span>
							{#if postRecord.category}
								<span
									class="py-0.2 border border-line-soft bg-surface-2 px-1.5 font-mono text-[9px] tracking-wider text-ink-mute uppercase"
								>
									{postRecord.category}
								</span>
							{/if}
						</div>
						<span class="max-w-md truncate text-xs text-ink-mute">{postRecord.excerpt}</span>
					</div>
				</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">/{postRecord.slug}</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">
					{formatToWIB(postRecord.updatedAt)}
				</td>
				<td class="px-4 py-3 text-right">
					<div class="flex items-center justify-end gap-1">
						<!-- Tombol Update / Edit Data -->
						<Button
							type="button"
							variant="ghost"
							onclick={() => openEditModal(postRecord)}
							ariaLabel="Ubah artikel"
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
							<input type="hidden" name="postId" value={postRecord.id} />
							<Button
								type="submit"
								variant="ghost"
								disabled={isSubmitting}
								ariaLabel="Hapus artikel"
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
				totalItems={data.posts.length}
				{pageSize}
				onpagechange={(targetPageNumber) => {
					currentPage = targetPageNumber;
					selection.clear();
				}}
			/>
		{/snippet}
	</DataTable>
</div>

<!-- Modal Dialog Create Post (Scrollable on small screens) -->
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
					<h3 class="text-lg font-bold text-ink">Tulis Artikel Baru</h3>
					<p class="mt-0.5 text-xs text-ink-mute">
						Buat artikel blog baru. Otomatis dibuatkan draf dalam 2 bahasa (EN &amp; ID) sekaligus.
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
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<div class="flex flex-col gap-1.5">
							<label for="create_post_lang" class="text-xs font-semibold text-ink"
								>Bahasa Utama</label
							>
							<CustomSelect
								id="create_post_lang"
								name="lang"
								bind:value={createLanguage}
								options={languageOptions}
								searchable={false}
							/>
						</div>

						<div class="flex flex-col gap-1.5">
							<label for="create_post_category" class="text-xs font-semibold text-ink"
								>Kategori</label
							>
							<CustomSelect
								id="create_post_category"
								name="category"
								bind:value={createCategory}
								options={categoryOptions}
								searchable={true}
								placeholder="Pilih kategori artikel..."
							/>
						</div>

						<div class="flex flex-col gap-1.5">
							<label for="create_post_status" class="text-xs font-semibold text-ink">Status</label>
							<CustomSelect
								id="create_post_status"
								name="status"
								bind:value={createStatus}
								options={statusOptions}
								searchable={false}
							/>
						</div>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="date" label="Tanggal Publikasi" name="date">
							<Input
								id="date"
								name="date"
								type="date"
								value={new Date().toISOString().split('T')[0]}
							/>
						</FormField>

						<FormField id="sortOrder" label="Urutan Tampil" name="sortOrder">
							<Input id="sortOrder" name="sortOrder" type="number" placeholder="1" value={1} />
						</FormField>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="title" label="Judul Artikel" name="title" required>
							<Input
								id="title"
								name="title"
								value={createTitle}
								oninput={handleCreateTitleInput}
								placeholder="Contoh: Modern Web Performance Tips"
								required
							/>
						</FormField>

						<FormField id="slug" label="Slug URL (otomatis dari judul)" name="slug" required>
							<Input
								id="slug"
								name="slug"
								value={createSlug}
								oninput={handleCreateSlugInput}
								placeholder="modern-web-performance-tips"
								required
							/>
						</FormField>
					</div>

					<FormField id="excerpt" label="Ringkasan Singkat (Excerpt)" name="excerpt">
						<Textarea
							id="excerpt"
							name="excerpt"
							rows={2}
							placeholder="Ringkasan 1-2 kalimat untuk preview feed dan SEO meta..."
						/>
					</FormField>

					<!-- Image / Cover with Instant Upload & Live Preview -->
					<ImageUploadInput
						id="thumbnailUrl"
						name="thumbnailUrl"
						bind:value={createThumbnailUrl}
						label="Cover Image / Thumbnail Artikel"
						placeholder="https://... atau klik Upload"
					/>

					<!-- Konten Artikel (Body) dengan Tab Write / Preview -->
					<div class="flex flex-col gap-2">
						<div class="flex items-center justify-between gap-2">
							<label for="body" class="text-xs font-semibold text-ink">
								Konten Artikel (Markdown)
							</label>
							<div class="flex items-center gap-2">
								<button
									type="button"
									onclick={() => openMarkdownImagePicker('create')}
									class="inline-flex items-center gap-1 border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-soft transition-colors hover:border-ink hover:text-ink"
								>
									<Icon name="add_photo_alternate" size={14} />
									<span>Sisipkan Gambar</span>
								</button>
								<div class="flex items-center border border-line bg-surface-2 p-0.5">
									<button
										type="button"
										onclick={() => (createEditorTab = 'write')}
										class="px-2.5 py-1 text-[11px] font-medium transition-colors {createEditorTab ===
										'write'
											? 'bg-ink font-semibold text-base'
											: 'text-ink-mute hover:text-ink'}"
									>
										Write
									</button>
									<button
										type="button"
										onclick={() => (createEditorTab = 'preview')}
										class="px-2.5 py-1 text-[11px] font-medium transition-colors {createEditorTab ===
										'preview'
											? 'bg-ink font-semibold text-base'
											: 'text-ink-mute hover:text-ink'}"
									>
										Preview
									</button>
								</div>
							</div>
						</div>

						<input type="hidden" name="body" value={createBodyText} />
						{#if createEditorTab === 'write'}
							<div
								role="region"
								aria-label="Area tulis markdown dengan drop dan paste gambar"
								onpaste={(clipboardEvent) => void handleMarkdownPaste('create', clipboardEvent)}
								ondragover={(dragEvent) => dragEvent.preventDefault()}
								ondrop={(dragEvent) => void handleMarkdownDrop('create', dragEvent)}
							>
								<Textarea
									id="body"
									rows={8}
									bind:value={createBodyText}
									placeholder="Dukung ## Heading, ### Subheading, **bold**, *italic*, `code`, > quote, list, ![alt](url), atau drop/paste (Ctrl+V) gambar langsung..."
								/>
							</div>
						{:else}
							<div class="max-h-72 overflow-y-auto border border-line bg-base p-4">
								<MarkdownArticle
									paragraphs={createPreviewParagraphs}
									emptyText="Tulis konten di tab Write untuk melihat preview..."
								/>
							</div>
						{/if}
						{#if isUploadingInlineImage}
							<span class="font-mono text-[11px] text-ink">
								Mengonversi gambar inline ke WebP...
							</span>
						{:else if inlineUploadError}
							<span class="text-[11px] text-red-400">✕ {inlineUploadError}</span>
						{/if}
						<span class="text-[11px] text-ink-mute">
							Mendukung heading (<code>##</code>, <code>###</code>), gambar (<code>![alt](url "caption")</code> — atau drop/paste gambar langsung), list, quote (<code>&gt;</code>), inline format, dan fenced code block (<code>```lang</code>).
						</span>
					</div>

					<!-- Artikel Terkait (Related Slugs) -->
					<div class="flex flex-col gap-1.5">
						<label for="create_post_related" class="text-xs font-semibold text-ink">
							Artikel Terkait (Related Articles)
						</label>
						<CustomSelect
							id="create_post_related"
							name="related"
							bind:value={createRelated}
							options={createRelatedOptions}
							multiple={true}
							searchable={true}
							placeholder="Pilih artikel terkait..."
						/>
					</div>

					<!-- FAQ Editor (Rich Results Schema) -->
					<ValueLabelListInput
						name="faq"
						label="FAQ Artikel (Rich Results SEO)"
						bind:items={createFaq}
						valuePlaceholder="Pertanyaan (Q)..."
						labelPlaceholder="Jawaban singkat & jelas (A)..."
						addButtonLabel="Tambah FAQ"
					/>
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

<!-- Modal Dialog Edit Post (Scrollable on small screens) -->
{#if selectedEditPost}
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
					<h3 class="text-lg font-bold text-ink">Edit Artikel</h3>
					<p class="mt-0.5 text-xs text-ink-mute">
						Perbarui rincian artikel ({selectedEditPost.lang}) — {selectedEditPost.title}.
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
						selectedEditPost = null;
					};
				}}
				class="flex flex-1 flex-col overflow-hidden"
			>
				<input type="hidden" name="postId" value={selectedEditPost.id} />

				<div class="flex-1 space-y-4 overflow-y-auto p-6">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<FormField id="edit_lang" label="Bahasa" name="lang">
							<Input id="edit_lang" name="lang" value={selectedEditPost.lang} disabled />
						</FormField>

						<div class="flex flex-col gap-1.5">
							<label for="edit_post_category" class="text-xs font-semibold text-ink">Kategori</label
							>
							<CustomSelect
								id="edit_post_category"
								name="category"
								bind:value={editCategory}
								options={categoryOptions}
								searchable={true}
								placeholder="Pilih kategori artikel..."
							/>
						</div>

						<div class="flex flex-col gap-1.5">
							<label for="edit_post_status" class="text-xs font-semibold text-ink">Status</label>
							<CustomSelect
								id="edit_post_status"
								name="status"
								bind:value={editStatus}
								options={statusOptions}
								searchable={false}
							/>
						</div>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="edit_date" label="Tanggal Publikasi" name="date">
							<Input id="edit_date" name="date" type="date" value={selectedEditPost.date} />
						</FormField>

						<FormField id="edit_sortOrder" label="Urutan Tampil" name="sortOrder">
							<Input
								id="edit_sortOrder"
								name="sortOrder"
								type="number"
								value={selectedEditPost.sortOrder}
							/>
						</FormField>
					</div>

					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="edit_title" label="Judul Artikel" name="title" required>
							<Input id="edit_title" name="title" value={selectedEditPost.title} required />
						</FormField>

						<FormField id="edit_slug" label="Slug URL" name="slug" required>
							<Input id="edit_slug" name="slug" value={selectedEditPost.slug} required />
						</FormField>
					</div>

					<FormField id="edit_excerpt" label="Ringkasan Singkat (Excerpt)" name="excerpt">
						<Textarea id="edit_excerpt" name="excerpt" rows={2} value={selectedEditPost.excerpt} />
					</FormField>

					<!-- Image / Cover with Instant Upload & Live Preview -->
					<ImageUploadInput
						id="edit_thumbnailUrl"
						name="thumbnailUrl"
						bind:value={editThumbnailUrl}
						label="Cover Image / Thumbnail Artikel"
					/>

					<!-- Konten Artikel (Body) dengan Tab Write / Preview -->
					<div class="flex flex-col gap-2">
						<div class="flex items-center justify-between gap-2">
							<label for="edit_body" class="text-xs font-semibold text-ink">
								Konten Artikel (Markdown)
							</label>
							<div class="flex items-center gap-2">
								<button
									type="button"
									onclick={() => openMarkdownImagePicker('edit')}
									class="inline-flex items-center gap-1 border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-soft transition-colors hover:border-ink hover:text-ink"
								>
									<Icon name="add_photo_alternate" size={14} />
									<span>Sisipkan Gambar</span>
								</button>
								<div class="flex items-center border border-line bg-surface-2 p-0.5">
									<button
										type="button"
										onclick={() => (editEditorTab = 'write')}
										class="px-2.5 py-1 text-[11px] font-medium transition-colors {editEditorTab ===
										'write'
											? 'bg-ink font-semibold text-base'
											: 'text-ink-mute hover:text-ink'}"
									>
										Write
									</button>
									<button
										type="button"
										onclick={() => (editEditorTab = 'preview')}
										class="px-2.5 py-1 text-[11px] font-medium transition-colors {editEditorTab ===
										'preview'
											? 'bg-ink font-semibold text-base'
											: 'text-ink-mute hover:text-ink'}"
									>
										Preview
									</button>
								</div>
							</div>
						</div>

						<input type="hidden" name="body" value={editBodyText} />
						{#if editEditorTab === 'write'}
							<div
								role="region"
								aria-label="Area edit markdown dengan drop dan paste gambar"
								onpaste={(clipboardEvent) => void handleMarkdownPaste('edit', clipboardEvent)}
								ondragover={(dragEvent) => dragEvent.preventDefault()}
								ondrop={(dragEvent) => void handleMarkdownDrop('edit', dragEvent)}
							>
								<Textarea
									id="edit_body"
									rows={8}
									bind:value={editBodyText}
									placeholder="Isi artikel... (drop atau paste Ctrl+V gambar langsung ke sini)"
								/>
							</div>
						{:else}
							<div class="max-h-72 overflow-y-auto border border-line bg-base p-4">
								<MarkdownArticle
									paragraphs={editPreviewParagraphs}
									emptyText="Tulis konten di tab Write untuk melihat preview..."
								/>
							</div>
						{/if}
						{#if isUploadingInlineImage}
							<span class="font-mono text-[11px] text-ink">
								Mengonversi gambar inline ke WebP...
							</span>
						{:else if inlineUploadError}
							<span class="text-[11px] text-red-400">✕ {inlineUploadError}</span>
						{/if}
						<span class="text-[11px] text-ink-mute">
							Mendukung heading (<code>##</code>, <code>###</code>), gambar (<code>![alt](url "caption")</code> — atau drop/paste gambar langsung), list, quote (<code>&gt;</code>), inline format, dan fenced code block (<code>```lang</code>).
						</span>
					</div>

					<!-- Artikel Terkait (Related Slugs) -->
					<div class="flex flex-col gap-1.5">
						<label for="edit_post_related" class="text-xs font-semibold text-ink">
							Artikel Terkait (Related Articles)
						</label>
						<CustomSelect
							id="edit_post_related"
							name="related"
							bind:value={editRelated}
							options={editRelatedOptions}
							multiple={true}
							searchable={true}
							placeholder="Pilih artikel terkait..."
						/>
					</div>

					<!-- FAQ Editor (Rich Results Schema) -->
					<ValueLabelListInput
						name="faq"
						label="FAQ Artikel (Rich Results SEO)"
						bind:items={editFaq}
						valuePlaceholder="Pertanyaan (Q)..."
						labelPlaceholder="Jawaban singkat & jelas (A)..."
						addButtonLabel="Tambah FAQ"
					/>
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

<MediaLibraryPicker
	bind:open={isMarkdownPickerOpen}
	multiple={false}
	title="Sisipkan Gambar ke Artikel"
	onselect={handleMarkdownImageSelected}
/>

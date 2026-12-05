<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { ActionData, PageData } from './$types';
	import type { PostRecord } from '$lib/modules/posts';
	import { DataTable } from '$lib/components/organisms';
	import { CustomSelect, ImageUploadInput, PaginationControl } from '$lib/components/molecules';
	import {
		Badge,
		Button,
		FormField,
		Icon,
		Input,
		Spinner,
		Textarea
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
	let createCategory = $state('');
	let createThumbnailUrl = $state('');

	// Edit form reactive state
	let editCategory = $state('');
	let editThumbnailUrl = $state('');

	let currentPage = $state(1);
	const pageSize = 8;
	const totalPages = $derived(Math.max(1, Math.ceil(data.posts.length / pageSize)));
	const paginatedPosts = $derived(
		data.posts.slice((currentPage - 1) * pageSize, currentPage * pageSize)
	);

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

	function openCreateModal(): void {
		createLanguage = 'EN';
		createCategory = data.categories[0]?.slug ?? '';
		createThumbnailUrl = '';
		showCreateModal = true;
	}

	function closeCreateModal(): void {
		showCreateModal = false;
	}

	function openEditModal(postRecord: PostRecord): void {
		selectedEditPost = postRecord;
		editCategory = postRecord.category || '';
		editThumbnailUrl = postRecord.thumbnailUrl || '';
	}

	function closeEditModal(): void {
		selectedEditPost = null;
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
				Kelola daftar artikel blog, tutorial, dan insight teknologi per bahasa (EN/ID). Otomatis dibuat dalam 2 bahasa.
			</p>
		</div>
		<Button variant="solid" onclick={openCreateModal} class="h-9 px-4 text-xs font-semibold">
			<Icon name="add" size={16} class="mr-1.5" />
			<span>Tulis Artikel</span>
		</Button>
	</div>

	<!-- Filter Language & Category Tabs -->
	<div class="border-line/60 flex flex-wrap items-center justify-between gap-4 border-b pb-3">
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
	{#if form?.errorMessage}
		<div class="border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-400">
			✕ {form.errorMessage}
		</div>
	{:else if form?.successMessage}
		<div class="border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-400">
			✓ {form.successMessage}
		</div>
	{/if}

	<!-- Posts Data Table with Smart Pagination -->
	<DataTable
		items={paginatedPosts}
		emptyTitle="Belum Ada Artikel"
		emptyDescription="Belum ada artikel blog yang diterbitkan."
		emptyIcon="article"
	>
		{#snippet header()}
			<tr>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Bahasa</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Tanggal</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Judul &amp; Kategori</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Slug</th>
				<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Diperbarui</th>
				<th class="px-4 py-3 text-right text-xs font-semibold uppercase text-ink-mute">Aksi</th>
			</tr>
		{/snippet}

		{#snippet row(postRecord)}
			<tr class="transition-colors hover:bg-surface-2/50">
				<td class="px-4 py-3">
					<Badge variant="outline" class="font-mono text-[10px] uppercase">
						{postRecord.lang}
					</Badge>
				</td>
				<td class="px-4 py-3 font-mono text-xs text-ink-mute">{postRecord.date || '—'}</td>
				<td class="px-4 py-3">
					<div class="flex flex-col">
						<div class="flex items-center gap-2">
							<span class="font-semibold text-ink">{postRecord.title}</span>
							{#if postRecord.category}
								<span
									class="border border-line-soft bg-surface-2 px-1.5 py-0.2 font-mono text-[9px] uppercase tracking-wider text-ink-mute"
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
				onpagechange={(targetPageNumber) => (currentPage = targetPageNumber)}
			/>
		{/snippet}
	</DataTable>
</div>

<!-- Modal Dialog Create Post (Scrollable on small screens) -->
{#if showCreateModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto">
		<div class="card my-auto flex max-h-[90dvh] w-full max-w-2xl flex-col border border-line bg-surface shadow-2xl overflow-hidden">
			<div class="flex-shrink-0 border-b border-line px-6 py-4 flex items-start justify-between bg-surface">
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
				<div class="flex-1 overflow-y-auto p-6 space-y-4">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div class="flex flex-col gap-1.5">
							<label for="create_post_lang" class="text-xs font-semibold text-ink">Bahasa Utama</label>
							<CustomSelect
								id="create_post_lang"
								name="lang"
								bind:value={createLanguage}
								options={languageOptions}
								searchable={false}
							/>
						</div>

						<div class="flex flex-col gap-1.5">
							<label for="create_post_category" class="text-xs font-semibold text-ink">Kategori</label>
							<CustomSelect
								id="create_post_category"
								name="category"
								bind:value={createCategory}
								options={categoryOptions}
								searchable={true}
								placeholder="Pilih kategori artikel..."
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
							<Input id="title" name="title" placeholder="Contoh: Modern Web Performance Tips" required />
						</FormField>

						<FormField id="slug" label="Slug URL" name="slug" required>
							<Input id="slug" name="slug" placeholder="modern-web-performance-tips" required />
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

					<!-- Konten Artikel (Body) -->
					<div class="flex flex-col gap-1.5">
						<label for="body" class="text-xs font-semibold text-ink">
							Konten Artikel (Body)
						</label>
						<Textarea
							id="body"
							name="body"
							rows={6}
							placeholder="Tulis isi artikel di sini. Gunakan pemisah baris ganda (Enter dua kali) untuk memisahkan setiap paragraf..."
						/>
						<span class="text-[11px] text-ink-mute">
							Gunakan baris kosong (double enter) untuk memisahkan paragraf konten artikel.
						</span>
					</div>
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

<!-- Modal Dialog Edit Post (Scrollable on small screens) -->
{#if selectedEditPost}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto">
		<div class="card my-auto flex max-h-[90dvh] w-full max-w-2xl flex-col border border-line bg-surface shadow-2xl overflow-hidden">
			<div class="flex-shrink-0 border-b border-line px-6 py-4 flex items-start justify-between bg-surface">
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

				<div class="flex-1 overflow-y-auto p-6 space-y-4">
					<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<FormField id="edit_lang" label="Bahasa" name="lang">
							<Input id="edit_lang" name="lang" value={selectedEditPost.lang} disabled />
						</FormField>

						<div class="flex flex-col gap-1.5">
							<label for="edit_post_category" class="text-xs font-semibold text-ink">Kategori</label>
							<CustomSelect
								id="edit_post_category"
								name="category"
								bind:value={editCategory}
								options={categoryOptions}
								searchable={true}
								placeholder="Pilih kategori artikel..."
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
							<Input
								id="edit_title"
								name="title"
								value={selectedEditPost.title}
								required
							/>
						</FormField>

						<FormField id="edit_slug" label="Slug URL" name="slug" required>
							<Input
								id="edit_slug"
								name="slug"
								value={selectedEditPost.slug}
								required
							/>
						</FormField>
					</div>

					<FormField id="edit_excerpt" label="Ringkasan Singkat (Excerpt)" name="excerpt">
						<Textarea
							id="edit_excerpt"
							name="excerpt"
							rows={2}
							value={selectedEditPost.excerpt}
						/>
					</FormField>

					<!-- Image / Cover with Instant Upload & Live Preview -->
					<ImageUploadInput
						id="edit_thumbnailUrl"
						name="thumbnailUrl"
						bind:value={editThumbnailUrl}
						label="Cover Image / Thumbnail Artikel"
					/>

					<!-- Konten Artikel (Body) -->
					<div class="flex flex-col gap-1.5">
						<label for="edit_body" class="text-xs font-semibold text-ink">
							Konten Artikel (Body)
						</label>
						<Textarea
							id="edit_body"
							name="body"
							rows={6}
							value={selectedEditPost.body ? selectedEditPost.body.join('\n\n') : ''}
							placeholder="Isi artikel..."
						/>
						<span class="text-[11px] text-ink-mute">
							Gunakan baris kosong (double enter) untuk memisahkan paragraf konten artikel.
						</span>
					</div>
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

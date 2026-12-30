<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import type { ActionData, PageData } from './$types';
	import { DataTable } from '$lib/components/organisms';
	import {
		BulkActionBar,
		PaginationControl,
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
		TriStateCheckbox
	} from '$lib/components/atoms';
	import { formatToWIB } from '$lib/modules/shared';

	interface PageProperties {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: PageProperties = $props();

	type ActiveTab = 'tech-stacks' | 'post-categories' | 'project-categories';
	let currentTab = $state<ActiveTab>('tech-stacks');

	let showCreateModal = $state(false);
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	let selectedEditItem = $state<any | null>(null);
	let isSubmitting = $state(false);

	let currentPage = $state(1);
	const pageSize = 10;

	const selection = createBulkSelection();
	let isBulkDeleting = $state(false);
	let bulkFeedback = $state<{ type: 'success' | 'error'; message: string } | null>(null);

	// Reset page and selection when tab changes
	$effect(() => {
		void currentTab;
		currentPage = 1;
		selection.clear();
		bulkFeedback = null;
	});

	const currentList = $derived(
		currentTab === 'tech-stacks'
			? data.techStacks
			: currentTab === 'post-categories'
				? data.postCategories
				: data.projectCategories
	);

	const totalPages = $derived(Math.max(1, Math.ceil(currentList.length / pageSize)));
	const paginatedList = $derived(
		currentList.slice((currentPage - 1) * pageSize, currentPage * pageSize)
	);
	const visibleMasterIds = $derived(paginatedList.map((item) => item.id));

	const currentMasterKind = $derived<'tech-stack' | 'post-category' | 'project-category'>(
		currentTab === 'tech-stacks'
			? 'tech-stack'
			: currentTab === 'post-categories'
				? 'post-category'
				: 'project-category'
	);

	const currentMasterLabel = $derived(
		currentTab === 'tech-stacks'
			? 'tech stack'
			: currentTab === 'post-categories'
				? 'kategori post'
				: 'kategori proyek'
	);

	async function handleBulkDelete(): Promise<void> {
		if (selection.count === 0) return;
		const confirmed = await requestConfirm({
			title: `Hapus ${selection.count} ${currentMasterLabel}?`,
			message: `${selection.count} ${currentMasterLabel} terpilih akan dihapus (soft delete).`,
			confirmLabel: 'Hapus',
			cancelLabel: 'Batal'
		});
		if (!confirmed) return;

		isBulkDeleting = true;
		bulkFeedback = null;
		try {
			const result = await executeBulkDeleteRequest('/api/admin/master-data/bulk-delete', {
				kind: currentMasterKind,
				ids: selection.selectedIds
			});
			if (!result.ok) {
				throw new Error(result.message || `Gagal menghapus ${currentMasterLabel}.`);
			}
			bulkFeedback = {
				type: 'success',
				message: `${result.deletedCount ?? selection.count} ${currentMasterLabel} berhasil dihapus.`
			};
			selection.clear();
			await invalidateAll();
		} catch (errorInstance: unknown) {
			bulkFeedback = {
				type: 'error',
				message:
					errorInstance instanceof Error
						? errorInstance.message
						: `Gagal menghapus ${currentMasterLabel}.`
			};
		} finally {
			isBulkDeleting = false;
		}
	}

	function openCreateModal(): void {
		showCreateModal = true;
	}

	function closeCreateModal(): void {
		showCreateModal = false;
	}

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	function openEditModal(targetItem: any): void {
		selectedEditItem = targetItem;
	}

	function closeEditModal(): void {
		selectedEditItem = null;
	}
</script>

<svelte:head>
	<title>Master Data CMS — rizzzdev</title>
</svelte:head>

<div class="flex flex-col gap-6 p-6">
	<!-- Page Header in Content Container -->
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-ink">Master Data</h1>
			<p class="mt-1 text-xs text-ink-mute">
				Kelola taksonomi bersama: Tech Stack, Kategori Blog, dan Kategori Portofolio.
			</p>
		</div>
		<Button variant="solid" onclick={openCreateModal} class="h-9 px-4 text-xs font-semibold">
			<Icon name="add" size={16} class="mr-1.5" />
			<span>Tambah Item</span>
		</Button>
	</div>

	<!-- Tab Navigation -->
	<div class="border-line/60 flex items-center gap-2 border-b pb-3">
		<button
			type="button"
			onclick={() => (currentTab = 'tech-stacks')}
			class="px-3 py-1 text-xs font-medium transition-colors {currentTab === 'tech-stacks'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			Tech Stack ({data.techStacks.length})
		</button>
		<button
			type="button"
			onclick={() => (currentTab = 'post-categories')}
			class="px-3 py-1 text-xs font-medium transition-colors {currentTab === 'post-categories'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			Kategori Post ({data.postCategories.length})
		</button>
		<button
			type="button"
			onclick={() => (currentTab = 'project-categories')}
			class="px-3 py-1 text-xs font-medium transition-colors {currentTab ===
			'project-categories'
				? 'bg-ink font-semibold text-base'
				: 'text-ink-mute hover:bg-surface-2 hover:text-ink'}"
		>
			Kategori Proyek ({data.projectCategories.length})
		</button>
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
		itemLabel={currentMasterLabel}
		ondelete={() => void handleBulkDelete()}
		onclear={() => selection.clear()}
	/>

	<!-- Data Table for Tech Stacks -->
	{#if currentTab === 'tech-stacks'}
		<DataTable
			items={paginatedList}
			emptyTitle="Belum Ada Tech Stack"
			emptyDescription="Tambahkan teknologi seperti SvelteKit, TypeScript, PostgreSQL, dll."
			emptyIcon="terminal"
		>
			{#snippet header()}
				<tr>
					<th class="w-10 px-4 py-3">
						<TriStateCheckbox
							checked={selection.isAllVisibleSelected(visibleMasterIds)}
							indeterminate={selection.isSomeVisibleSelected(visibleMasterIds)}
							ariaLabel="Pilih semua tech stack di halaman ini"
							onchange={() => selection.toggleAllVisible(visibleMasterIds)}
						/>
					</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Nama</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Slug</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Peran / Klasifikasi</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Urutan</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Diperbarui</th>
					<th class="px-4 py-3 text-right text-xs font-semibold uppercase text-ink-mute">Aksi</th>
				</tr>
			{/snippet}

			{#snippet row(techItem)}
				<tr class="transition-colors hover:bg-surface-2/50 {selection.has(techItem.id) ? 'bg-surface-2/70' : ''}">
					<td class="w-10 px-4 py-3">
						<TriStateCheckbox
							checked={selection.has(techItem.id)}
							ariaLabel={`Pilih tech stack ${techItem.name}`}
							onchange={() => selection.toggleOne(techItem.id)}
						/>
					</td>
					<td class="px-4 py-3 font-semibold text-ink">{techItem.name}</td>
					<td class="px-4 py-3 font-mono text-xs text-ink-mute">/{techItem.slug}</td>
					<td class="px-4 py-3">
						<Badge variant="outline" class="text-[10px] text-ink-mute">
							{'role' in techItem && techItem.role ? techItem.role : 'General'}
						</Badge>
					</td>
					<td class="px-4 py-3 font-mono text-xs text-ink-mute">{techItem.sortOrder}</td>
					<td class="px-4 py-3 font-mono text-xs text-ink-mute">
						{formatToWIB(techItem.updatedAt)}
					</td>
					<td class="px-4 py-3 text-right">
						<div class="flex items-center justify-end gap-1">
							<Button
								type="button"
								variant="ghost"
								onclick={() => openEditModal(techItem)}
								ariaLabel="Ubah tech stack"
								class="h-7 px-2 text-xs text-ink-mute hover:text-ink"
							>
								<Icon name="edit" size={16} />
							</Button>

							<form
								method="POST"
								action="?/deleteTechStack"
								use:enhance={() => {
									isSubmitting = true;
									return async ({ update }) => {
										await update();
										isSubmitting = false;
									};
								}}
								class="inline-block"
							>
								<input type="hidden" name="techStackId" value={techItem.id} />
								<Button
									type="submit"
									variant="ghost"
									disabled={isSubmitting}
									ariaLabel="Hapus tech stack"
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
					totalItems={data.techStacks.length}
					{pageSize}
					onpagechange={(targetPageNumber) => {
						currentPage = targetPageNumber;
						selection.clear();
					}}
				/>
			{/snippet}
		</DataTable>
	{:else if currentTab === 'post-categories'}
		<!-- Data Table for Post Categories -->
		<DataTable
			items={paginatedList}
			emptyTitle="Belum Ada Kategori Post"
			emptyDescription="Tambahkan kategori blog seperti Frontend, Engineering, Tips, dll."
			emptyIcon="folder"
		>
			{#snippet header()}
				<tr>
					<th class="w-10 px-4 py-3">
						<TriStateCheckbox
							checked={selection.isAllVisibleSelected(visibleMasterIds)}
							indeterminate={selection.isSomeVisibleSelected(visibleMasterIds)}
							ariaLabel="Pilih semua kategori post di halaman ini"
							onchange={() => selection.toggleAllVisible(visibleMasterIds)}
						/>
					</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Nama Kategori</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Slug</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Urutan</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Diperbarui</th>
					<th class="px-4 py-3 text-right text-xs font-semibold uppercase text-ink-mute">Aksi</th>
				</tr>
			{/snippet}

			{#snippet row(categoryItem)}
				<tr class="transition-colors hover:bg-surface-2/50 {selection.has(categoryItem.id) ? 'bg-surface-2/70' : ''}">
					<td class="w-10 px-4 py-3">
						<TriStateCheckbox
							checked={selection.has(categoryItem.id)}
							ariaLabel={`Pilih kategori post ${categoryItem.name}`}
							onchange={() => selection.toggleOne(categoryItem.id)}
						/>
					</td>
					<td class="px-4 py-3 font-semibold text-ink">{categoryItem.name}</td>
					<td class="px-4 py-3 font-mono text-xs text-ink-mute">/{categoryItem.slug}</td>
					<td class="px-4 py-3 font-mono text-xs text-ink-mute">{categoryItem.sortOrder}</td>
					<td class="px-4 py-3 font-mono text-xs text-ink-mute">
						{formatToWIB(categoryItem.updatedAt)}
					</td>
					<td class="px-4 py-3 text-right">
						<div class="flex items-center justify-end gap-1">
							<Button
								type="button"
								variant="ghost"
								onclick={() => openEditModal(categoryItem)}
								ariaLabel="Ubah kategori post"
								class="h-7 px-2 text-xs text-ink-mute hover:text-ink"
							>
								<Icon name="edit" size={16} />
							</Button>

							<form
								method="POST"
								action="?/deletePostCategory"
								use:enhance={() => {
									isSubmitting = true;
									return async ({ update }) => {
										await update();
										isSubmitting = false;
									};
								}}
								class="inline-block"
							>
								<input type="hidden" name="postCategoryId" value={categoryItem.id} />
								<Button
									type="submit"
									variant="ghost"
									disabled={isSubmitting}
									ariaLabel="Hapus kategori post"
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
					totalItems={data.postCategories.length}
					{pageSize}
					onpagechange={(targetPageNumber) => {
						currentPage = targetPageNumber;
						selection.clear();
					}}
				/>
			{/snippet}
		</DataTable>
	{:else}
		<!-- Data Table for Project Categories -->
		<DataTable
			items={paginatedList}
			emptyTitle="Belum Ada Kategori Proyek"
			emptyDescription="Tambahkan kategori portofolio seperti Fullstack, Mobile, Frontend, dll."
			emptyIcon="folder"
		>
			{#snippet header()}
				<tr>
					<th class="w-10 px-4 py-3">
						<TriStateCheckbox
							checked={selection.isAllVisibleSelected(visibleMasterIds)}
							indeterminate={selection.isSomeVisibleSelected(visibleMasterIds)}
							ariaLabel="Pilih semua kategori proyek di halaman ini"
							onchange={() => selection.toggleAllVisible(visibleMasterIds)}
						/>
					</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Nama Kategori</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Slug</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Urutan</th>
					<th class="px-4 py-3 text-xs font-semibold uppercase text-ink-mute">Diperbarui</th>
					<th class="px-4 py-3 text-right text-xs font-semibold uppercase text-ink-mute">Aksi</th>
				</tr>
			{/snippet}

			{#snippet row(categoryItem)}
				<tr class="transition-colors hover:bg-surface-2/50 {selection.has(categoryItem.id) ? 'bg-surface-2/70' : ''}">
					<td class="w-10 px-4 py-3">
						<TriStateCheckbox
							checked={selection.has(categoryItem.id)}
							ariaLabel={`Pilih kategori proyek ${categoryItem.name}`}
							onchange={() => selection.toggleOne(categoryItem.id)}
						/>
					</td>
					<td class="px-4 py-3 font-semibold text-ink">{categoryItem.name}</td>
					<td class="px-4 py-3 font-mono text-xs text-ink-mute">/{categoryItem.slug}</td>
					<td class="px-4 py-3 font-mono text-xs text-ink-mute">{categoryItem.sortOrder}</td>
					<td class="px-4 py-3 font-mono text-xs text-ink-mute">
						{formatToWIB(categoryItem.updatedAt)}
					</td>
					<td class="px-4 py-3 text-right">
						<div class="flex items-center justify-end gap-1">
							<Button
								type="button"
								variant="ghost"
								onclick={() => openEditModal(categoryItem)}
								ariaLabel="Ubah kategori proyek"
								class="h-7 px-2 text-xs text-ink-mute hover:text-ink"
							>
								<Icon name="edit" size={16} />
							</Button>

							<form
								method="POST"
								action="?/deleteProjectCategory"
								use:enhance={() => {
									isSubmitting = true;
									return async ({ update }) => {
										await update();
										isSubmitting = false;
									};
								}}
								class="inline-block"
							>
								<input type="hidden" name="projectCategoryId" value={categoryItem.id} />
								<Button
									type="submit"
									variant="ghost"
									disabled={isSubmitting}
									ariaLabel="Hapus kategori proyek"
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
					totalItems={data.projectCategories.length}
					{pageSize}
					onpagechange={(targetPageNumber) => {
						currentPage = targetPageNumber;
						selection.clear();
					}}
				/>
			{/snippet}
		</DataTable>
	{/if}
</div>

<!-- Modal Dialog Create Master Item -->
{#if showCreateModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto">
		<div class="card my-auto flex max-h-[90dvh] w-full max-w-md flex-col border border-line bg-surface shadow-2xl overflow-hidden">
			<div class="flex-shrink-0 border-b border-line px-6 py-4 flex items-start justify-between bg-surface">
				<div>
					<h3 class="text-lg font-bold text-ink">
						Tambah {currentTab === 'tech-stacks'
							? 'Tech Stack'
							: currentTab === 'post-categories'
								? 'Kategori Post'
								: 'Kategori Proyek'}
					</h3>
					<p class="mt-0.5 text-xs text-ink-mute">
						{currentTab === 'tech-stacks'
							? 'Tambahkan teknologi, framework, atau tool ke dalam daftar master.'
							: currentTab === 'post-categories'
								? 'Tambahkan klasifikasi kategori untuk pengelompokan artikel blog.'
								: 'Tambahkan klasifikasi kategori untuk pengelompokan portofolio proyek.'}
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
				action={currentTab === 'tech-stacks'
					? '?/createTechStack'
					: currentTab === 'post-categories'
						? '?/createPostCategory'
						: '?/createProjectCategory'}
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
					<FormField id="name" label="Nama Item" name="name" required>
						<Input
							id="name"
							name="name"
							placeholder={currentTab === 'tech-stacks'
								? 'Contoh: SvelteKit'
								: currentTab === 'post-categories'
									? 'Contoh: Engineering'
									: 'Contoh: Fullstack'}
							required
						/>
					</FormField>

					<FormField id="slug" label="Slug URL" name="slug" required>
						<Input
							id="slug"
							name="slug"
							placeholder={currentTab === 'tech-stacks'
								? 'sveltekit'
								: currentTab === 'post-categories'
									? 'engineering'
									: 'fullstack'}
							required
						/>
					</FormField>

					{#if currentTab === 'tech-stacks'}
						<FormField id="role" label="Peran / Klasifikasi" name="role">
							<Input id="role" name="role" placeholder="Contoh: Framework / Frontend / Database" />
						</FormField>
					{/if}

					<FormField id="sortOrder" label="Urutan Tampil" name="sortOrder">
						<Input id="sortOrder" name="sortOrder" type="number" placeholder="1" value={1} />
					</FormField>
				</div>

				<div class="flex-shrink-0 border-t border-line px-6 py-4 flex items-center justify-end gap-3 bg-surface">
					<Button type="button" variant="outline" onclick={closeCreateModal}>Batal</Button>
					<Button type="submit" disabled={isSubmitting} class="disabled:opacity-50">
						{#if isSubmitting}
							<Spinner size={14} class="mr-1.5" />
							<span>Menyimpan...</span>
						{:else}
							<Icon name="check" size={16} class="mr-1.5" />
							<span>Simpan Item</span>
						{/if}
					</Button>
				</div>
			</form>
		</div>
	</div>
{/if}

<!-- Modal Dialog Edit Master Item (Opsi Update Data) -->
{#if selectedEditItem}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto">
		<div class="card my-auto flex max-h-[90dvh] w-full max-w-md flex-col border border-line bg-surface shadow-2xl overflow-hidden">
			<div class="flex-shrink-0 border-b border-line px-6 py-4 flex items-start justify-between bg-surface">
				<div>
					<h3 class="text-lg font-bold text-ink">
						Edit {currentTab === 'tech-stacks'
							? 'Tech Stack'
							: currentTab === 'post-categories'
								? 'Kategori Post'
								: 'Kategori Proyek'}
					</h3>
					<p class="mt-0.5 text-xs text-ink-mute">
						Perbarui detail entri {selectedEditItem.name}.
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
				action={currentTab === 'tech-stacks'
					? '?/updateTechStack'
					: currentTab === 'post-categories'
						? '?/updatePostCategory'
						: '?/updateProjectCategory'}
				use:enhance={() => {
					isSubmitting = true;
					return async ({ update }) => {
						await update();
						isSubmitting = false;
						selectedEditItem = null;
					};
				}}
				class="flex flex-1 flex-col overflow-hidden"
			>
				{#if currentTab === 'tech-stacks'}
					<input type="hidden" name="techStackId" value={selectedEditItem.id} />
				{:else if currentTab === 'post-categories'}
					<input type="hidden" name="postCategoryId" value={selectedEditItem.id} />
				{:else}
					<input type="hidden" name="projectCategoryId" value={selectedEditItem.id} />
				{/if}

				<div class="flex-1 overflow-y-auto p-6 space-y-4">
					<FormField id="edit_name" label="Nama Item" name="name" required>
						<Input
							id="edit_name"
							name="name"
							value={selectedEditItem.name}
							required
						/>
					</FormField>

					<FormField id="edit_slug" label="Slug URL" name="slug" required>
						<Input
							id="edit_slug"
							name="slug"
							value={selectedEditItem.slug}
							required
						/>
					</FormField>

					{#if currentTab === 'tech-stacks'}
						<FormField id="edit_role" label="Peran / Klasifikasi" name="role">
							<Input
								id="edit_role"
								name="role"
								value={'role' in selectedEditItem && selectedEditItem.role ? selectedEditItem.role : ''}
							/>
						</FormField>
					{/if}

					<FormField id="edit_sortOrder" label="Urutan Tampil" name="sortOrder">
						<Input
							id="edit_sortOrder"
							name="sortOrder"
							type="number"
							value={selectedEditItem.sortOrder}
						/>
					</FormField>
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

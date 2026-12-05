<script lang="ts">
	import { AdminField, requestConfirm } from '$lib/components';
	import type { MasterItem } from '$lib/data';
	import {
		createMasterItem,
		deleteMasterItem,
		getAdminSession,
		updateMasterItem,
		slugify,
		type MasterCollection
	} from '$lib/features/api';
	import { fieldErrorsOf, masterItemSchema } from '$lib/features/validation';

	let {
		collection,
		label,
		items,
		onSaved,
		hasRole = false
	}: {
		collection: MasterCollection;
		label: string;
		items: MasterItem[];
		onSaved: () => Promise<void>;
		/** Tampilkan field role (hanya tech stack — dipakai grid About & marquee). */
		hasRole?: boolean;
	} = $props();

	let message = $state('');
	let saveSucceeded = $state(true);

	let newName = $state('');
	let newSlug = $state('');
	let newRole = $state('');

	// Editing state per item — di-reset setelah tiap operasi sukses.
	let editingSlug = $state('');
	let editName = $state('');
	let editRole = $state('');

	// Error per-field validasi zod (kunci: slug / name / role).
	let addErrors = $state<Record<string, string>>({});
	let editErrors = $state<Record<string, string>>({});

	const session = $derived(getAdminSession());

	function startEdit(slug: string, name: string, role: string) {
		editingSlug = slug;
		editName = name;
		editRole = role;
		editErrors = {};
	}

	function cancelEdit() {
		editingSlug = '';
		editName = '';
		editRole = '';
		editErrors = {};
	}

	async function add() {
		if (!session) return;
		const candidate = {
			slug: newSlug.trim() || slugify(newName),
			name: newName.trim(),
			...(hasRole && newRole.trim() ? { role: newRole.trim() } : {})
		};
		const validation = masterItemSchema.safeParse(candidate);
		if (!validation.success) {
			addErrors = fieldErrorsOf(validation.error.issues);
			return;
		}
		addErrors = {};
		const result = await createMasterItem(collection, candidate, session);
		setStatus(result);
		if (result.ok) {
			newName = '';
			newSlug = '';
			newRole = '';
			await onSaved();
		}
	}

	async function saveEdit(slug: string) {
		if (!session) return;
		const candidate = {
			name: editName.trim(),
			slug,
			...(hasRole && editRole.trim() ? { role: editRole.trim() } : {})
		};
		const validation = masterItemSchema.safeParse(candidate);
		if (!validation.success) {
			editErrors = fieldErrorsOf(validation.error.issues);
			return;
		}
		editErrors = {};
		const result = await updateMasterItem(collection, slug, candidate, session);
		setStatus(result);
		if (result.ok) {
			cancelEdit();
			await onSaved();
		}
	}

	async function remove(slug: string) {
		if (!session) return;
		const confirmed = await requestConfirm({
			title: `Hapus "${slug}" dari ${label}?`,
			message: 'Item yang mereferensikannya akan menampilkan slug-nya.',
			confirmLabel: 'Delete'
		});
		if (!confirmed) return;
		const result = await deleteMasterItem(collection, slug, session);
		setStatus(result);
		if (result.ok) await onSaved();
	}

	function setStatus(result: { ok: boolean; message: string }) {
		message = result.message;
		saveSucceeded = result.ok;
	}
</script>

<div class="card">
	<div class="flex items-center justify-between gap-4 border-b border-line p-4">
		<span class="group-title">
			{label}
		</span>
		<span class="font-mono text-micro text-ink-faint">{items.length} item</span>
	</div>

	<div class="flex flex-col gap-4 p-4">
		<div class="flex flex-col gap-2">
			{#each items as item (item.slug)}
				<div class="flex flex-wrap items-center gap-2 border border-line-soft p-3">
					{#if editingSlug === item.slug}
						<div class="flex flex-1 flex-wrap items-center gap-2">
							<AdminField
								label="Name"
								bind:value={editName}
								class="w-full sm:flex-1"
								placeholder="Display name"
								error={editErrors.name}
							/>
							{#if hasRole}
								<AdminField
									label="Role"
									bind:value={editRole}
									class="w-full sm:flex-1"
									placeholder="e.g. Framework"
									error={editErrors.role}
								/>
							{/if}
							<div class="flex gap-2">
								<button
									type="button"
									class="btn btn-outline px-4"
									onclick={() => saveEdit(item.slug)}
								>
									Save
								</button>
								<button type="button" class="btn btn-outline px-4" onclick={cancelEdit}>
									Cancel
								</button>
							</div>
						</div>
					{:else}
						<span class="flex-1 font-mono text-caption text-ink">
							{item.name}
							<span class="text-ink-faint"> · {item.slug}</span>
							{#if hasRole && item.role}
								<span class="text-ink-faint"> · {item.role}</span>
							{/if}
						</span>
						<div class="flex gap-2">
							<button
								type="button"
								class="btn btn-outline px-4"
								onclick={() => startEdit(item.slug, item.name, item.role ?? '')}
							>
								Edit
							</button>
							<button type="button" class="btn btn-outline px-4" onclick={() => remove(item.slug)}>
								Delete
							</button>
						</div>
					{/if}
				</div>
			{/each}
		</div>

		<div class="flex flex-col gap-2 border-t border-line pt-4">
			<span class="label-micro">Tambah item baru</span>
			<div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
				<AdminField
					label="Name"
					bind:value={newName}
					placeholder="e.g. Next.js"
					error={addErrors.name}
				/>
				<AdminField
					label="Slug (kosongkan untuk otomatis)"
					bind:value={newSlug}
					placeholder="kebab-case"
					error={addErrors.slug}
				/>
				{#if hasRole}
					<AdminField
						label="Role (opsional)"
						bind:value={newRole}
						placeholder="e.g. Framework"
						error={addErrors.role}
					/>
				{/if}
			</div>
			<div class="flex justify-end">
				<button type="button" class="btn px-4" onclick={add}> + Add </button>
			</div>
		</div>

		{#if message}
			<p
				class="font-mono text-micro text-ink-soft"
				class:text-ink-mute={!saveSucceeded}
				role="status"
			>
				{message}
			</p>
		{/if}
	</div>
</div>

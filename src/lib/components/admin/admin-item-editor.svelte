<script lang="ts">
	import { AdminFaqEditor, AdminField, AdminListEditor, AdminPairEditor } from '$lib/components';
	import { getAdminSession, uploadThumbnail } from '$lib/features/api';
	import { isPost, isProject, isService, type DetailItem } from '$lib/data';
	import { copyItemToOtherLang, itemExistsInOtherLang, lang, master } from '$lib/features/cms';

	let {
		item,
		index,
		onDelete,
		errors = {}
	}: {
		item: DetailItem;
		index: number;
		onDelete: () => void;
		/** Error per-field validasi zod (kunci field, mis. `slug`, `links.demo`). */
		errors?: Record<string, string>;
	} = $props();

	// all accordions start collapsed; the header shows the title so content stays discoverable
	let open = $state(false);

	const hasErrors = $derived(Object.keys(errors).length > 0);

	// Item dengan error validasi otomatis terbuka agar field yang ditandai terlihat.
	$effect(() => {
		if (hasErrors) open = true;
	});

	// Older stored items may lack optional fields — normalise so editors bind.
	$effect(() => {
		if (isPost(item) && !Array.isArray(item.faq)) item.faq = [];
		if (!item.thumbnail) item.thumbnail = '';
	});

	// Upload thumbnail via API → isi field URL (opsional, gagal = field tetap kosong).
	let fileInput: HTMLInputElement | undefined = $state();
	let uploadStatus = $state('');

	function pickFile() {
		fileInput?.click();
	}

	async function onFileSelected() {
		const file = fileInput?.files?.[0];
		if (!file) return;
		const session = getAdminSession();
		if (!session) {
			uploadStatus = 'Sesi tidak ditemukan — login ulang.';
			return;
		}
		uploadStatus = 'Mengunggah…';
		const result = await uploadThumbnail(file, session);
		uploadStatus = result.message;
		if (result.ok && result.url) item.thumbnail = result.url;
		if (fileInput) fileInput.value = '';
	}

	function onProjectCategory(value: string) {
		if (!isProject(item)) return;
		item.category = value;
	}

	function toggleStack(slug: string) {
		if (isPost(item)) return;
		const index = item.stack.indexOf(slug);
		if (index >= 0) {
			item.stack.splice(index, 1);
		} else {
			item.stack.push(slug);
		}
	}

	/* ---- copy lintas bahasa ("Copy to EN/ID") ---- */
	const collection = $derived(isPost(item) ? 'posts' : isService(item) ? 'services' : 'projects');
	const otherLangLabel = $derived(lang.value === 'en' ? 'ID' : 'EN');
	const otherLangHasItem = $derived(itemExistsInOtherLang(item.slug, collection));
	let copyStatus = $state('');

	function onCopyToOtherLang() {
		const targetLang = copyItemToOtherLang(item);
		copyStatus = targetLang
			? `Disalin ke ${targetLang.toUpperCase()} — pindah ke bahasa ${targetLang.toUpperCase()} lalu Save changes.`
			: `Item dengan slug yang sama sudah ada di ${otherLangLabel}.`;
	}
</script>

<div class="card">
	<button
		type="button"
		class="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors duration-300 hover:bg-glow"
		onclick={() => (open = !open)}
	>
		<span class="group-title">
			{String(index + 1).padStart(2, '0')} · {item.title || item.slug}
			{#if hasErrors}
				<span class="text-ink"> ✕</span>
			{/if}
		</span>
		<span class="font-mono text-caption text-ink-faint" aria-hidden="true">{open ? '−' : '+'}</span>
	</button>

	{#if open}
		<div class="flex flex-col gap-4 border-t border-line p-4">
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<AdminField
					label="Slug (URL)"
					bind:value={item.slug}
					placeholder="kebab-case"
					error={errors.slug}
				/>
				<AdminField label="Title" bind:value={item.title} error={errors.title} />
			</div>

			<div class="flex flex-col gap-2">
				<span class="label-micro">Thumbnail (opsional)</span>
				<div class="flex items-start gap-2">
					<input
						bind:value={item.thumbnail}
						placeholder="/uploads/thumbnails/…"
						class="field flex-1"
					/>
					<input
						type="file"
						accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
						class="hidden"
						bind:this={fileInput}
						onchange={onFileSelected}
					/>
					<button type="button" class="btn btn-outline px-4" onclick={pickFile}>Upload</button>
					{#if item.thumbnail}
						<button
							type="button"
							class="btn btn-outline px-4"
							onclick={() => (item.thumbnail = '')}
							aria-label="Remove thumbnail"
						>
							×
						</button>
					{/if}
				</div>
				{#if uploadStatus}
					<span class="font-mono text-micro text-ink-soft" role="status">{uploadStatus}</span>
				{/if}
			</div>

			{#if isService(item)}
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<AdminField label="Number (01, 02…)" bind:value={item.num} error={errors.num} />
					<AdminField label="Tagline" bind:value={item.tagline} error={errors.tagline} />
				</div>
				<AdminField label="Blurb" textarea rows={3} bind:value={item.blurb} error={errors.blurb} />
				<AdminListEditor label="Tags" items={item.tags} placeholder="e.g. Fullstack" />
			{/if}

			{#if isProject(item)}
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div class="flex flex-col gap-2">
						<span class="label-micro">Category</span>
						<select
							class="field"
							value={item.category}
							aria-invalid={errors.category ? 'true' : undefined}
							onchange={(changeEvent) => onProjectCategory(changeEvent.currentTarget.value)}
						>
							{#each master.projectCategories as category (category.slug)}
								<option value={category.slug}>{category.name}</option>
							{/each}
						</select>
						{#if errors.category}
							<p class="font-mono text-micro font-semibold text-ink" role="alert">
								✕ {errors.category}
							</p>
						{/if}
					</div>
					<AdminField label="Year" bind:value={item.year} error={errors.year} />
				</div>
				<AdminField
					label="Summary"
					textarea
					rows={3}
					bind:value={item.summary}
					error={errors.summary}
				/>
				<AdminField
					label="Problem statement"
					textarea
					rows={4}
					bind:value={item.problem}
					error={errors.problem}
				/>
				<AdminListEditor
					label="Solution design (rancangan solusi)"
					textarea
					rows={3}
					items={item.solution}
					placeholder="Paragraph"
				/>
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<AdminField
						label="Live demo URL"
						bind:value={item.links.demo}
						error={errors['links.demo']}
					/>
					<AdminField
						label="GitHub URL"
						bind:value={item.links.github}
						error={errors['links.github']}
					/>
				</div>
			{/if}

			{#if isPost(item)}
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div class="flex flex-col gap-2">
						<span class="label-micro">Category</span>
						<select
							class="field"
							bind:value={item.category}
							aria-invalid={errors.category ? 'true' : undefined}
						>
							{#each master.postCategories as category (category.slug)}
								<option value={category.slug}>{category.name}</option>
							{/each}
						</select>
						{#if errors.category}
							<p class="font-mono text-micro font-semibold text-ink" role="alert">
								✕ {errors.category}
							</p>
						{/if}
					</div>
					<AdminField label="Date (e.g. Mar 2026)" bind:value={item.date} error={errors.date} />
				</div>
				<AdminField
					label="Excerpt"
					textarea
					rows={3}
					bind:value={item.excerpt}
					error={errors.excerpt}
				/>
				{#if item.faq}<AdminFaqEditor items={item.faq} />{/if}
			{/if}

			{#if isPost(item)}
				<AdminListEditor
					label="Body / paragraphs"
					textarea
					rows={3}
					items={item.body}
					placeholder="Paragraph"
				/>
			{:else if isService(item)}
				<AdminListEditor
					label="Intro / paragraphs"
					textarea
					rows={3}
					items={item.intro}
					placeholder="Paragraph"
				/>
			{/if}

			{#if isService(item)}
				<AdminPairEditor
					label="Features"
					items={item.features}
					firstPlaceholder="Num (01)"
					secondPlaceholder="Description"
				/>
				<div class="flex flex-col gap-2">
					<span class="label-micro">Stack (tech stack master)</span>
					<div class="flex flex-wrap gap-2">
						{#each master.techStacks as stack (stack.slug)}
							<button
								type="button"
								class="filter-pill"
								aria-pressed={item.stack.includes(stack.slug)}
								onclick={() => toggleStack(stack.slug)}
							>
								{stack.name}
							</button>
						{/each}
					</div>
				</div>
				<AdminPairEditor
					label="Outcomes / Results"
					items={item.outcomes}
					firstPlaceholder="Value"
					secondPlaceholder="Label"
				/>
				<AdminListEditor label="Deliverables" items={item.deliverables} />
			{:else if isProject(item)}
				<AdminPairEditor
					label="Features"
					items={item.features}
					firstPlaceholder="Num (01)"
					secondPlaceholder="Description"
				/>
				<div class="flex flex-col gap-2">
					<span class="label-micro">Stack (tech stack master)</span>
					<div class="flex flex-wrap gap-2">
						{#each master.techStacks as stack (stack.slug)}
							<button
								type="button"
								class="filter-pill"
								aria-pressed={item.stack.includes(stack.slug)}
								onclick={() => toggleStack(stack.slug)}
							>
								{stack.name}
							</button>
						{/each}
					</div>
				</div>
				<AdminPairEditor
					label="KPI solusi (Solution KPIs)"
					items={item.kpis}
					firstPlaceholder="Value"
					secondPlaceholder="Label"
				/>
			{/if}

			<AdminListEditor label="Related slugs" items={item.related} placeholder="another-item-slug" />

			<div class="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
				<div class="flex flex-wrap items-center gap-3">
					<button
						type="button"
						class="btn btn-outline px-4"
						onclick={onCopyToOtherLang}
						disabled={otherLangHasItem}
						title="Salin item ini ke bahasa lain (deep copy, slug sama) — lalu terjemahkan di bahasa target"
					>
						{otherLangHasItem ? `Sudah ada di ${otherLangLabel}` : `Copy to ${otherLangLabel}`}
					</button>
					{#if copyStatus}
						<span class="font-mono text-micro text-ink-soft" role="status">{copyStatus}</span>
					{/if}
				</div>
				<button type="button" class="btn btn-outline" onclick={onDelete}>Delete</button>
			</div>
		</div>
	{/if}
</div>

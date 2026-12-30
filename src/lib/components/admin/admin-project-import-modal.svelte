<script lang="ts">
	import { tick } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import { enhance } from '$app/forms';
	import { Badge, Button, Icon, Spinner } from '$lib/components/atoms';
	import { uploadImageBatch, type UploadBatchItemResult } from '$lib/features/media';
	import {
		buildResolvedImportPayload,
		collectReferencedMediaFiles,
		importProjectDocumentSchema,
		type ImportProjectDocument
	} from '$lib/modules/projects';

	interface AdminProjectImportModalProperties {
		open: boolean;
		existingSlugs: string[];
		registeredStackSlugs: string[];
		registeredCategorySlugs: string[];
	}

	let {
		open = $bindable(false),
		existingSlugs,
		registeredStackSlugs,
		registeredCategorySlugs
	}: AdminProjectImportModalProperties = $props();

	let rawJsonText = $state('');
	let resolvedJsonPayload = $state('');
	let conflictMode = $state<'fail' | 'upsert'>('upsert');
	let preserveMedia = $state(true);
	let autoRegisterMasterData = $state(true);
	let previewLang = $state<'en' | 'id'>('en');
	let isSubmitting = $state(false);
	let fileLoadError = $state('');
	let selectedFileName = $state('');
	let attachedImages = $state<File[]>([]);
	let uploadProgressText = $state('');
	let uploadErrorMessage = $state('');
	let formElement = $state<HTMLFormElement | null>(null);

	const folderPickerAttributes = {
		webkitdirectory: '',
		directory: ''
	} as Record<string, string>;

	const parsedState = $derived.by(() => {
		const trimmed = rawJsonText.trim();
		if (!trimmed) {
			return { status: 'empty' as const, document: null, error: '' };
		}

		let parsedRaw: unknown;
		try {
			parsedRaw = JSON.parse(trimmed);
		} catch {
			return {
				status: 'invalid' as const,
				document: null,
				error: 'Format JSON tidak valid. Periksa tanda kutip, koma, atau kurung kurawal.'
			};
		}

		const result = importProjectDocumentSchema.safeParse(parsedRaw);
		if (!result.success) {
			const issue = result.error.issues[0];
			const fieldPath = issue?.path.length ? `${issue.path.join('.')}: ` : '';
			return {
				status: 'invalid' as const,
				document: null,
				error: `${fieldPath}${issue?.message ?? 'Struktur dokumen JSON tidak sesuai kontrak.'}`
			};
		}

		return {
			status: 'valid' as const,
			document: result.data as ImportProjectDocument,
			error: ''
		};
	});

	const stackSet = $derived(new Set(registeredStackSlugs));
	const categorySet = $derived(new Set(registeredCategorySlugs));
	const existingSlugSet = $derived(new Set(existingSlugs));

	const missingStacks = $derived(
		parsedState.document ? parsedState.document.stack.filter((slug) => !stackSet.has(slug)) : []
	);
	const isCategoryMissing = $derived(
		Boolean(parsedState.document?.category && !categorySet.has(parsedState.document.category))
	);
	const isSlugExisting = $derived(
		Boolean(parsedState.document && existingSlugSet.has(parsedState.document.slug))
	);
	const activePreview = $derived(
		parsedState.document
			? previewLang === 'en'
				? parsedState.document.en
				: parsedState.document.id
			: null
	);

	const referencedFilenames = $derived(
		parsedState.document ? collectReferencedMediaFiles(parsedState.document) : []
	);

	const attachedFilesByName = $derived.by(() => {
		const map = new SvelteMap<string, File>();
		for (const fileItem of attachedImages) {
			if (!map.has(fileItem.name)) {
				map.set(fileItem.name, fileItem);
			}
		}
		return map;
	});

	const matchedFilesToUpload = $derived(
		referencedFilenames
			.map((filename) => attachedFilesByName.get(filename))
			.filter((fileItem): fileItem is File => Boolean(fileItem))
	);

	const unmatchedReferencedFilenames = $derived(
		referencedFilenames.filter((filename) => !attachedFilesByName.has(filename))
	);

	function resetAttachmentState(): void {
		attachedImages = [];
		uploadProgressText = '';
		uploadErrorMessage = '';
		resolvedJsonPayload = '';
	}

	function closeModal(): void {
		open = false;
	}

	async function handleFileSelection(event: Event): Promise<void> {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		fileLoadError = '';
		resolvedJsonPayload = '';
		selectedFileName = file.name;
		try {
			rawJsonText = await file.text();
		} catch {
			fileLoadError = 'Gagal membaca file JSON yang dipilih.';
		}
		input.value = '';
	}

	function handleImagesAttached(event: Event): void {
		const input = event.target as HTMLInputElement;
		if (!input.files || input.files.length === 0) return;

		const imageFiles = Array.from(input.files).filter(
			(fileItem) =>
				fileItem.type.startsWith('image/') || /\.(png|jpe?g|webp|avif|gif)$/i.test(fileItem.name)
		);

		const merged = new SvelteMap<string, File>();
		for (const existingFile of attachedImages) {
			merged.set(existingFile.name, existingFile);
		}
		for (const newFile of imageFiles) {
			merged.set(newFile.name, newFile);
		}
		attachedImages = Array.from(merged.values());
		uploadErrorMessage = '';
		input.value = '';
	}

	async function handlePrepareAndSubmit(): Promise<void> {
		if (parsedState.status !== 'valid' || !formElement || isSubmitting) {
			return;
		}

		uploadErrorMessage = '';
		resolvedJsonPayload = '';

		if (matchedFilesToUpload.length > 0) {
			isSubmitting = true;
			uploadProgressText = `Mengunggah 0 / ${matchedFilesToUpload.length} gambar dokumentasi ke WebP...`;

			const batchResults: UploadBatchItemResult[] = await uploadImageBatch(matchedFilesToUpload, {
				concurrency: 2,
				onItemSettled: (_settled, completedCount, totalCount) => {
					uploadProgressText = `Mengunggah ${completedCount} / ${totalCount} gambar dokumentasi ke WebP...`;
				}
			});

			const failedUploads: string[] = [];
			const uploadedUrlByFilename: Record<string, string> = {};

			for (const itemResult of batchResults) {
				if (itemResult.status === 'success' && itemResult.result) {
					uploadedUrlByFilename[itemResult.file.name] = itemResult.result.url;
				} else {
					failedUploads.push(
						`${itemResult.file.name}: ${itemResult.errorMessage ?? 'Gagal diunggah'}`
					);
				}
			}

			if (failedUploads.length > 0) {
				uploadErrorMessage = `Sebagian gambar gagal diunggah: ${failedUploads.join(' · ')}`;
				uploadProgressText = '';
				isSubmitting = false;
				return;
			}

			resolvedJsonPayload = buildResolvedImportPayload(rawJsonText, uploadedUrlByFilename);
			uploadProgressText = 'Menyimpan proyek & galeri dokumentasi (EN + ID)...';
			await tick();
		}

		formElement.requestSubmit();
	}
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6"
	>
		<div
			class="card my-auto flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden border border-line bg-surface shadow-2xl"
		>
			<div
				class="flex flex-shrink-0 items-start justify-between border-b border-line bg-surface px-6 py-4"
			>
				<div>
					<h3 class="text-lg font-bold text-ink">Import Dokumen Proyek (JSON Dwibahasa)</h3>
					<p class="mt-0.5 text-xs text-ink-mute">
						Upload file <code class="font-mono text-ink">.json</code> atau tempel output dari
						<code class="font-mono text-ink">porto-work-creator</code>, lalu lampirkan folder
						<code class="font-mono text-ink">project-documentation/</code> bila ada.
					</p>
				</div>
				<button
					type="button"
					onclick={closeModal}
					class="p-1 text-ink-mute transition-colors hover:text-ink"
					aria-label="Tutup dialog import"
				>
					<Icon name="close" size={18} />
				</button>
			</div>

			<form
				bind:this={formElement}
				method="POST"
				action="?/importJson"
				use:enhance={() => {
					isSubmitting = true;
					return async ({ result, update }) => {
						await update();
						isSubmitting = false;
						uploadProgressText = '';
						if (result.type === 'success') {
							rawJsonText = '';
							selectedFileName = '';
							resetAttachmentState();
							open = false;
						}
					};
				}}
				class="flex flex-1 flex-col overflow-hidden"
			>
				<input type="hidden" name="documentJson" value={resolvedJsonPayload || rawJsonText} />

				<div class="flex-1 space-y-4 overflow-y-auto p-6">
					<!-- File picker + paste header -->
					<div
						class="flex flex-wrap items-center justify-between gap-3 border border-dashed border-line-soft bg-surface-2/40 p-3"
					>
						<div class="flex items-center gap-2 text-xs text-ink-mute">
							<Icon name="upload_file" size={18} class="text-ink" />
							<span>
								{selectedFileName
									? `File dimuat: ${selectedFileName}`
									: 'Pilih file .json atau tempel langsung di bawah'}
							</span>
						</div>
						<label
							class="inline-flex cursor-pointer items-center gap-1.5 border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-2"
						>
							<Icon name="folder_open" size={14} />
							<span>Pilih File JSON</span>
							<input
								type="file"
								accept=".json,application/json"
								onchange={handleFileSelection}
								class="sr-only"
							/>
						</label>
					</div>

					{#if fileLoadError}
						<div class="border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
							✕ {fileLoadError}
						</div>
					{/if}

					<!-- Raw JSON textarea -->
					<div class="flex flex-col gap-1.5">
						<div class="flex items-center justify-between">
							<label for="import_document_json" class="text-xs font-semibold text-ink">
								Dokumen JSON Proyek
							</label>
							{#if rawJsonText.trim()}
								<button
									type="button"
									onclick={() => {
										rawJsonText = '';
										selectedFileName = '';
										resetAttachmentState();
									}}
									class="text-[11px] text-ink-mute hover:text-ink"
								>
									Bersihkan
								</button>
							{/if}
						</div>
						<textarea
							id="import_document_json"
							bind:value={rawJsonText}
							rows={7}
							spellcheck="false"
							placeholder={'{\n  "$schema": "rizzzdev-porto/work-document/v1",\n  "slug": "nama-proyek",\n  "en": { "title": "..." },\n  "id": { "title": "..." }\n}'}
							class="w-full border border-line bg-surface-2/60 p-3 font-mono text-xs text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none"
						></textarea>
					</div>

					<!-- Live Validation & Preview -->
					{#if parsedState.status === 'invalid'}
						<div class="border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
							✕ {parsedState.error}
						</div>
					{:else if parsedState.status === 'valid' && parsedState.document && activePreview}
						<div class="space-y-4 border border-line bg-surface-2/30 p-4">
							<div
								class="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3"
							>
								<div class="flex flex-wrap items-center gap-2">
									<Badge variant="solid" class="bg-emerald-500/20 text-emerald-300">
										JSON Valid
									</Badge>
									<span class="font-mono text-xs text-ink">/{parsedState.document.slug}</span>
									<Badge variant="outline" class="font-mono text-[10px]">
										{parsedState.document.year}
									</Badge>
									{#if parsedState.document.category}
										<Badge variant="outline" class="font-mono text-[10px]">
											{parsedState.document.category}
										</Badge>
									{/if}
									{#if parsedState.document.selected}
										<Badge variant="solid" class="bg-amber-500/20 text-amber-300">Selected ★</Badge>
									{/if}
								</div>

								<div class="flex items-center gap-1 border border-line bg-surface p-0.5">
									<button
										type="button"
										onclick={() => (previewLang = 'en')}
										class="px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors {previewLang ===
										'en'
											? 'bg-ink text-base'
											: 'text-ink-mute hover:text-ink'}"
									>
										EN
									</button>
									<button
										type="button"
										onclick={() => (previewLang = 'id')}
										class="px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors {previewLang ===
										'id'
											? 'bg-ink text-base'
											: 'text-ink-mute hover:text-ink'}"
									>
										ID
									</button>
								</div>
							</div>

							<!-- Conflict & Master Data Notices -->
							{#if isSlugExisting}
								<div class="border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300">
									⚠ Slug <code class="font-mono">/{parsedState.document.slug}</code> sudah ada di database.
									Pastikan mode konflik di bawah sesuai kebutuhan Anda.
								</div>
							{/if}

							{#if missingStacks.length > 0 || isCategoryMissing}
								<div
									class="space-y-1 border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300"
								>
									<div class="font-semibold">Master Data belum terdaftar di server ini:</div>
									{#if isCategoryMissing}
										<div>
											• Kategori baru:
											<code class="font-mono">{parsedState.document.category}</code>
										</div>
									{/if}
									{#if missingStacks.length > 0}
										<div>
											• Tech stack baru:
											<span class="font-mono">{missingStacks.join(', ')}</span>
										</div>
									{/if}
								</div>
							{/if}

							<!-- Localized Content Preview -->
							<div class="space-y-2 text-xs">
								<div class="text-sm font-bold text-ink">{activePreview.title}</div>
								<p class="whitespace-pre-line text-ink-mute">{activePreview.summary || '—'}</p>

								<div class="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
									<div class="border border-line-soft bg-surface p-2.5">
										<div class="font-mono text-[10px] text-ink-mute uppercase">Solution</div>
										<div class="mt-1 font-semibold text-ink">
											{activePreview.solution.length} paragraf
										</div>
									</div>
									<div class="border border-line-soft bg-surface p-2.5">
										<div class="font-mono text-[10px] text-ink-mute uppercase">Key Highlights</div>
										<div class="mt-1 font-semibold text-ink">
											{activePreview.features.length} poin
										</div>
									</div>
									<div class="border border-line-soft bg-surface p-2.5">
										<div class="font-mono text-[10px] text-ink-mute uppercase">Solution KPIs</div>
										<div class="mt-1 font-semibold text-ink">
											{activePreview.kpis.length} metrik
										</div>
									</div>
								</div>

								{#if parsedState.document.stack.length > 0}
									<div class="flex flex-wrap gap-1.5 pt-2">
										{#each parsedState.document.stack as stackSlug (stackSlug)}
											<span
												class="border px-2 py-0.5 font-mono text-[10px] {stackSet.has(stackSlug)
													? 'border-line bg-surface text-ink-mute'
													: 'border-amber-500/40 bg-amber-500/10 text-amber-300'}"
											>
												{stackSlug}{stackSet.has(stackSlug) ? '' : ' (baru)'}
											</span>
										{/each}
									</div>
								{/if}
							</div>

							<!-- Media Folder Attachment Section when JSON references local screenshots -->
							{#if referencedFilenames.length > 0}
								<div class="space-y-3 border-t border-line pt-3 text-xs">
									<div class="flex flex-wrap items-center justify-between gap-2">
										<div>
											<div class="font-semibold text-ink">
												Lampirkan Gambar Dokumentasi ({matchedFilesToUpload.length}/{referencedFilenames.length}
												cocok)
											</div>
											<div class="text-[11px] text-ink-mute">
												Pilih folder <code class="font-mono">project-documentation/</code> agar thumbnail
												&amp; galeri langsung terunggah saat menyimpan.
											</div>
										</div>
										<div class="flex flex-wrap items-center gap-2">
											<label
												class="inline-flex cursor-pointer items-center gap-1.5 border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-2"
											>
												<Icon name="folder_open" size={14} />
												<span>Pilih Folder</span>
												<input
													type="file"
													multiple
													{...folderPickerAttributes}
													onchange={handleImagesAttached}
													class="sr-only"
												/>
											</label>
											<label
												class="inline-flex cursor-pointer items-center gap-1.5 border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-2"
											>
												<Icon name="image" size={14} />
												<span>Pilih Gambar</span>
												<input
													type="file"
													accept="image/*"
													multiple
													onchange={handleImagesAttached}
													class="sr-only"
												/>
											</label>
										</div>
									</div>

									<div class="flex flex-wrap gap-1.5">
										{#each referencedFilenames as filename (filename)}
											{@const isMatched = attachedFilesByName.has(filename)}
											<span
												class="inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] {isMatched
													? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
													: 'border-line bg-surface text-ink-mute'}"
											>
												<span>{isMatched ? '✓' : '○'}</span>
												<span>{filename}</span>
											</span>
										{/each}
									</div>

									{#if attachedImages.length > 0 && unmatchedReferencedFilenames.length > 0}
										<div class="text-[11px] text-amber-300">
											Sebagian file referensi belum ada di lampiran; hanya file yang cocok yang akan
											diunggah ke galeri.
										</div>
									{/if}
								</div>
							{/if}
						</div>
					{/if}

					{#if uploadErrorMessage}
						<div class="border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
							✕ {uploadErrorMessage}
						</div>
					{/if}

					{#if uploadProgressText}
						<div
							class="flex items-center gap-2 border border-line bg-surface-2/60 p-3 text-xs text-ink"
						>
							<Spinner size={14} />
							<span>{uploadProgressText}</span>
						</div>
					{/if}

					<!-- Import Options -->
					<div
						class="grid grid-cols-1 gap-3 border border-line-soft bg-surface-2/30 p-4 text-xs sm:grid-cols-2"
					>
						<div class="flex flex-col gap-2">
							<span class="font-semibold text-ink">Jika slug sudah terdaftar:</span>
							<label class="flex cursor-pointer items-center gap-2 text-ink-mute">
								<input
									type="radio"
									name="conflictMode"
									value="upsert"
									bind:group={conflictMode}
									class="text-ink"
								/>
								<span>Perbarui EN &amp; ID (Upsert)</span>
							</label>
							<label class="flex cursor-pointer items-center gap-2 text-ink-mute">
								<input
									type="radio"
									name="conflictMode"
									value="fail"
									bind:group={conflictMode}
									class="text-ink"
								/>
								<span>Tolak (hanya proyek baru)</span>
							</label>
						</div>

						<div class="flex flex-col gap-2">
							<span class="font-semibold text-ink">Opsi Tambahan:</span>
							<label class="flex cursor-pointer items-center gap-2 text-ink-mute">
								<input
									type="checkbox"
									name="preserveMedia"
									value="true"
									bind:checked={preserveMedia}
									class="size-4 border-line bg-surface-2 text-ink"
								/>
								<span>Pertahankan thumbnail &amp; galeri existing saat update</span>
							</label>
							<label class="flex cursor-pointer items-center gap-2 text-ink-mute">
								<input
									type="checkbox"
									name="autoRegisterMasterData"
									value="true"
									bind:checked={autoRegisterMasterData}
									class="size-4 border-line bg-surface-2 text-ink"
								/>
								<span>Daftarkan otomatis stack/kategori baru ke Master Data</span>
							</label>
						</div>
					</div>
				</div>

				<div
					class="flex flex-shrink-0 items-center justify-end gap-3 border-t border-line bg-surface px-6 py-4"
				>
					<Button type="button" variant="outline" onclick={closeModal}>Batal</Button>
					<Button
						type="button"
						onclick={handlePrepareAndSubmit}
						disabled={isSubmitting || parsedState.status !== 'valid'}
						class="disabled:opacity-50"
					>
						{#if isSubmitting}
							<Spinner size={14} class="mr-1.5" />
							<span>Menerapkan...</span>
						{:else}
							<Icon name="check" size={16} class="mr-1.5" />
							<span>
								{matchedFilesToUpload.length > 0
									? `Unggah ${matchedFilesToUpload.length} Gambar & Simpan (EN + ID)`
									: 'Terapkan & Simpan (EN + ID)'}
							</span>
						{/if}
					</Button>
				</div>
			</form>
		</div>
	</div>
{/if}

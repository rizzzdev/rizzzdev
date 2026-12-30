<script lang="ts">
	import {
		AdminDashboard,
		AdminInquiries,
		AdminItemEditor,
		AdminMasterEditor,
		AdminSelectedEditor,
		Button,
		requestConfirm
	} from '$lib/components';
	import {
		content,
		cmsStatus,
		lang,
		resetContent,
		setLang,
		markContentSaved,
		markContentSyncing
	} from '$lib/features/cms';
	import {
		pushContent,
		getAdminSession,
		clearAdminSession,
		fetchMasterData,
		type AdminSession
	} from '$lib/features/api';
	import { hydrateMasterFromApi, master } from '$lib/features/cms';
	import { contentPayloadSchema, fieldErrorsOf } from '$lib/features/validation';
	import { resolve } from '$app/paths';
	import { beforeNavigate, goto } from '$app/navigation';

	// Hanya koleksi yang dapat diedit admin. Site/copy/ui adalah konten statis
	// yang di-hardcode di src/lib/data/* — untuk mengubahnya, edit file tersebut.
	type Tab = 'dashboard' | 'services' | 'projects' | 'selected' | 'posts' | 'master' | 'inquiries';

	/** Error per-field per item — kunci: index item → field → pesan. */
	type ItemErrors = Record<number, Record<string, string>>;
	type CollectionErrors = { services: ItemErrors; projects: ItemErrors; posts: ItemErrors };

	let tab = $state<Tab>('dashboard');
	let collectionErrors = $state<CollectionErrors>({ services: {}, projects: {}, posts: {} });

	/** Kelompokkan error zod (kunci `services.0.title`) per item per koleksi. */
	function errorsFor(
		collection: keyof CollectionErrors,
		fieldErrors: Record<string, string>
	): ItemErrors {
		const grouped: ItemErrors = {};
		for (const [key, message] of Object.entries(fieldErrors)) {
			const parts = key.split('.');
			if (parts[0] !== collection || parts.length < 3) continue;
			const index = Number(parts[1]);
			if (!Number.isInteger(index)) continue;
			const field = parts.slice(2).join('.');
			if (!grouped[index]) grouped[index] = {};
			grouped[index][field] = message;
		}
		return grouped;
	}

	// Sesi admin API CMS (sessionStorage — bukan localStorage). Null saat SSR;
	// diisi pada inisialisasi client. Guard $effect mengarahkan ke halaman login.
	let session = $state<AdminSession | null>(getAdminSession());

	// Proteksi halaman: belum login → /admin/login (client-side guard).
	$effect(() => {
		if (!session) goto(resolve('/admin/login'), { replaceState: true });
	});

	const dirty = $derived(JSON.stringify(content) !== cmsStatus.savedJson);
	const tabs = $derived<{ key: Tab; label: string; count: number }[]>([
		{ key: 'dashboard', label: 'Dashboard', count: 0 },
		{ key: 'services', label: 'Services', count: content.services.length },
		{ key: 'projects', label: 'Projects', count: content.projects.length },
		{
			key: 'selected',
			label: 'Selected',
			count: content.projects.filter((project) => project.selected === true).length
		},
		{ key: 'posts', label: 'Blog', count: content.posts.length },
		{ key: 'master', label: 'Master Data', count: 0 },
		{ key: 'inquiries', label: 'Inquiries', count: 0 }
	]);

	async function refreshMaster() {
		const remote = await fetchMasterData();
		if (remote) hydrateMasterFromApi(remote);
	}

	function addService() {
		const nextCount = content.services.length + 1;
		content.services.push({
			slug: `new-service-${nextCount}`,
			num: String(nextCount).padStart(2, '0'),
			title: 'New Service',
			tagline: '',
			blurb: '',
			tags: [],
			intro: [''],
			features: [],
			deliverables: [],
			stack: [],
			outcomes: [],
			related: [],
			thumbnail: ''
		});
	}

	function addProject() {
		const nextCount = content.projects.length + 1;
		content.projects.push({
			slug: `new-project-${nextCount}`,
			category: 'fullstack',
			year: '2026',
			title: 'New Project',
			summary: '',
			problem: '',
			solution: [''],
			kpis: [],
			features: [],
			stack: [],
			links: { demo: '', github: '' },
			related: [],
			thumbnail: '',
			selected: false
		});
	}

	function addPost() {
		const nextCount = content.posts.length + 1;
		content.posts.push({
			slug: `new-post-${nextCount}`,
			category: 'frontend',
			date: '2026',
			title: 'New Article',
			excerpt: '',
			body: [''],
			related: [],
			faq: [],
			thumbnail: ''
		});
	}

	async function onReset() {
		const confirmed = await requestConfirm({
			title: 'Reset konten bahasa aktif?',
			message: 'Konten dikembalikan ke bawaan. Hasilnya baru terbit setelah disimpan ke API.',
			confirmLabel: 'Reset'
		});
		if (confirmed) resetContent();
	}

	function onLogout() {
		clearAdminSession();
		session = null;
		// Guard $effect akan mengarahkan ke halaman login.
	}

	async function onSave() {
		if (!session) {
			goto(resolve('/admin/login'), { replaceState: true });
			return;
		}
		// Validasi zod SEMUA koleksi sebelum dikirim (mirror schema backend;
		// tidak menunggu 400 dari API). Error per-field ditandai di tiap item.
		const validation = contentPayloadSchema.safeParse({
			services: content.services,
			projects: content.projects,
			posts: content.posts
		});
		if (!validation.success) {
			const fieldErrors = fieldErrorsOf(validation.error.issues);
			collectionErrors = {
				services: errorsFor('services', fieldErrors),
				projects: errorsFor('projects', fieldErrors),
				posts: errorsFor('posts', fieldErrors)
			};
			cmsStatus.syncing = false;
			cmsStatus.message = 'Ada input yang belum valid — periksa field yang ditandai.';
			cmsStatus.ok = false;
			return;
		}
		collectionErrors = { services: {}, projects: {}, posts: {} };
		markContentSyncing();
		const result = await pushContent(lang.value, content, session);
		// Push 401 menghapus sesi — tarik ulang agar panel login muncul.
		session = getAdminSession();
		if (result.ok) {
			markContentSaved(result.message);
		} else {
			cmsStatus.syncing = false;
			cmsStatus.message = result.message;
			cmsStatus.ok = false;
		}
	}

	// Guard: block client-side navigation while unsaved edits exist. Navigasi
	// dibatalkan sinkron (modal async), lalu setelah konfirmasi navigasi dijalankan
	// ulang manual agar guard tidak kehilangan kendali.
	beforeNavigate((navigation) => {
		if (!dirty || !navigation.to) return;
		navigation.cancel();
		void requestConfirm({
			title: 'Perubahan belum disimpan',
			message: 'Tinggalkan halaman dan buang perubahan?',
			confirmLabel: 'Discard changes'
		}).then((leave) => {
			if (!leave || !navigation.to) return;
			markContentSaved('Perubahan dibuang.');
			const { pathname, search, hash } = navigation.to.url;
			goto(resolve(`${pathname}${search}${hash}`));
		});
	});

	// Guard: warn before full page unload (reload / close tab) while unsaved edits exist.
	$effect(() => {
		const handler = (event: BeforeUnloadEvent) => {
			if (dirty) {
				event.preventDefault();
				event.returnValue = '';
			}
		};
		window.addEventListener('beforeunload', handler);
		return () => window.removeEventListener('beforeunload', handler);
	});

	async function onDeleteItem<T>(items: T[], index: number) {
		const confirmed = await requestConfirm({
			title: 'Hapus item ini?',
			message: 'Item akan dihapus dari konten bahasa aktif — belum tersimpan sampai Save changes.',
			confirmLabel: 'Delete'
		});
		if (confirmed) items.splice(index, 1);
	}

	// Muat master data segar dari API saat halaman admin dibuka (di luar
	// [[lang]] layout yang hanya menghidrasi master untuk halaman publik).
	$effect(() => {
		if (session) refreshMaster();
	});
</script>

<svelte:head>
	<title>Content Studio — {content.site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="section min-h-svh">
	{#if session}
		<div class="container-lux">
			<header class="flex flex-wrap items-end justify-between gap-6">
				<div data-reveal>
					<span class="eyebrow">Admin — CMS</span>
					<h1 class="section-title">
						Content <em>Studio</em>
					</h1>
					<p class="mt-4 max-w-xl text-ink-mute">
						Kelola konten yang tampil di situs. Perubahan diedit dulu di halaman ini, lalu tombol
						<b class="text-ink">Save changes</b> mengirimkannya ke API CMS — semua pengunjung
						melihat hasilnya. Bahasa yang sedang diedit:
						<b class="text-ink">{lang.value === 'id' ? 'Bahasa Indonesia' : 'English'}</b> — gunakan tombol
						EN/ID untuk berpindah bahasa.
					</p>
				</div>
				<div class="flex flex-wrap items-center gap-4" data-reveal data-reveal-delay={120}>
					<span
						role="status"
						aria-live="polite"
						class="font-mono text-micro tracking-hairline text-ink-soft"
					>
						{cmsStatus.syncing
							? 'Menyimpan ke API…'
							: !cmsStatus.ok && cmsStatus.message
								? `✕ ${cmsStatus.message}`
								: dirty
									? '● Ada perubahan yang belum disimpan'
									: cmsStatus.message || 'Semua perubahan tersimpan'}
					</span>
					<Button href="/" variant="ghost" icon="arrow-up-right">View site</Button>
					<Button variant="outline" onclick={() => setLang(lang.value === 'id' ? 'en' : 'id')}>
						{lang.value === 'id' ? 'EN' : 'ID'}
					</Button>
					<Button variant="outline" onclick={onReset}>Reset</Button>
					<Button onclick={onSave} disabled={cmsStatus.syncing} class={dirty ? '' : 'opacity-60'}>
						Save changes
					</Button>
				</div>
			</header>

			<div class="card mt-8 flex flex-wrap items-center justify-between gap-4 p-6" data-reveal>
				<span class="font-mono text-micro tracking-hairline text-ink-soft">
					Terhubung ke API CMS sebagai <b class="text-ink">{session.username}</b>
				</span>
				<Button variant="ghost" onclick={onLogout}>Logout</Button>
			</div>

			<div
				class="mt-12 flex flex-wrap gap-3"
				role="group"
				aria-label="Content sections"
				data-reveal
				data-reveal-delay={200}
			>
				{#each tabs as tabOption (tabOption.key)}
					<button
						type="button"
						class="filter-pill"
						aria-pressed={tab === tabOption.key}
						onclick={() => (tab = tabOption.key)}
					>
						{tabOption.label}{tabOption.count > 0 ? ` (${tabOption.count})` : ''}
					</button>
				{/each}
			</div>

			{#if tab === 'dashboard'}
				<div class="mt-12 flex flex-col gap-4">
					<AdminDashboard
						{session}
						{content}
						techStacksCount={master.techStacks.length}
						postCategoriesCount={master.postCategories.length}
						projectCategoriesCount={master.projectCategories.length}
					/>
				</div>
			{:else if tab === 'services'}
				<div class="mt-12 flex flex-col gap-4">
					{#each content.services as service, index (service.slug)}
						<AdminItemEditor
							item={service}
							{index}
							errors={collectionErrors.services[index] ?? {}}
							onDelete={() => onDeleteItem(content.services, index)}
						/>
					{/each}
					<div class="flex justify-center border border-dashed border-line-soft p-4">
						<Button variant="outline" onclick={addService}>+ Add service</Button>
					</div>
				</div>
			{:else if tab === 'projects'}
				<div class="mt-12 flex flex-col gap-4">
					{#each content.projects as project, index (project.slug)}
						<AdminItemEditor
							item={project}
							{index}
							errors={collectionErrors.projects[index] ?? {}}
							onDelete={() => onDeleteItem(content.projects, index)}
						/>
					{/each}
					<div class="flex justify-center border border-dashed border-line-soft p-4">
						<Button variant="outline" onclick={addProject}>+ Add project</Button>
					</div>
				</div>
			{:else if tab === 'selected'}
				<div class="mt-12 flex flex-col gap-4">
					<AdminSelectedEditor projects={content.projects} />
				</div>
			{:else if tab === 'master'}
				<div class="mt-12 flex flex-col gap-4">
					<p class="max-w-xl text-ink-mute">
						Master data bersifat <b class="text-ink">shared (tanpa bahasa)</b> — satu set untuk EN &amp;
						ID. Item konten (service, project, blog) mereferensikan slug di sini, jadi pilihannya dibatasi.
						Slug yang dihapus tetap dipakai item lama (nama tampil sebagai slug).
					</p>
					<AdminMasterEditor
						collection="tech-stacks"
						label="Tech Stack"
						items={master.techStacks}
						onSaved={refreshMaster}
						hasRole
					/>
					<AdminMasterEditor
						collection="post-categories"
						label="Post Categories"
						items={master.postCategories}
						onSaved={refreshMaster}
					/>
					<AdminMasterEditor
						collection="project-categories"
						label="Project Categories"
						items={master.projectCategories}
						onSaved={refreshMaster}
					/>
				</div>
			{:else if tab === 'posts'}
				<div class="mt-12 flex flex-col gap-4">
					{#each content.posts as post, index (post.slug)}
						<AdminItemEditor
							item={post}
							{index}
							errors={collectionErrors.posts[index] ?? {}}
							onDelete={() => onDeleteItem(content.posts, index)}
						/>
					{/each}
					<div class="flex justify-center border border-dashed border-line-soft p-4">
						<Button variant="outline" onclick={addPost}>+ Add article</Button>
					</div>
				</div>
			{:else if tab === 'inquiries'}
				<div class="mt-12 flex flex-col gap-4">
					<AdminInquiries {session} />
				</div>
			{/if}
		</div>
	{:else}
		<div class="container-lux">
			<p
				class="py-24 text-center font-mono text-micro tracking-hairline text-ink-soft"
				role="status"
			>
				Redirecting…
			</p>
		</div>
	{/if}
</section>

import {
	site as defaultSite,
	siteId as defaultSiteId,
	copy as defaultCopy,
	copyId as defaultCopyId,
	ui as defaultUi,
	uiId as defaultUiId,
	services as defaultServices,
	servicesId as defaultServicesId,
	projects as defaultProjects,
	projectsId as defaultProjectsId,
	posts as defaultPosts,
	postsId as defaultPostsId,
	techStacks as defaultTechStacks,
	postCategories as defaultPostCategories,
	projectCategories as defaultProjectCategories
} from '$lib/data';
import {
	isProject,
	isService,
	type DetailItem,
	type MasterItem,
	type PageCopy,
	type Post,
	type Project,
	type Service,
	type SiteConfig,
	type UiCopy
} from '$lib/data';

export type Lang = 'en' | 'id';

export interface ContentState {
	site: SiteConfig;
	copy: PageCopy;
	ui: UiCopy;
	services: Service[];
	projects: Project[];
	posts: Post[];
}

/**
 * Koleksi yang dikelola API CMS — satu-satunya konten yang dapat diedit admin.
 * Site/copy/ui adalah konten statis di bundle (src/lib/data/*) dan TIDAK
 * pernah diambil dari API.
 */
export interface ContentCollections {
	services: Service[];
	projects: Project[];
	posts: Post[];
}

// localStorage khusus preferensi saja: bahasa (LANG_KEY). Konten TIDAK lagi
// disimpan di localStorage — sumber konten adalah API CMS (SSR) dengan data
// bundle sebagai fallback, dan edit admin hanya in-memory sampai di-push.
const LANG_KEY = 'rizzzdev:lang';

const clone = <T>(value: T): T => {
	if (typeof structuredClone === 'function') {
		try {
			return structuredClone(value);
		} catch {
			// structuredClone melempar DataCloneError pada PROXY reaktif Svelte
			// ($state) — mis. item dari editor admin. Fallback JSON aman untuk
			// data CMS (bentuk polos, JSON-safe): baca melalui proxy → objek polos.
		}
	}
	return JSON.parse(JSON.stringify(value)) as T;
};

const defaults = (): ContentState => ({
	site: clone(defaultSite),
	copy: clone(defaultCopy),
	ui: clone(defaultUi),
	services: clone(defaultServices),
	projects: clone(defaultProjects),
	posts: clone(defaultPosts)
});

const defaultsId = (): ContentState => ({
	site: clone(defaultSiteId),
	copy: clone(defaultCopyId),
	ui: clone(defaultUiId),
	services: clone(defaultServicesId),
	projects: clone(defaultProjectsId),
	posts: clone(defaultPostsId)
});

/**
 * Gabungkan koleksi dari API ke atas data bundle — site/copy/ui selalu dari
 * bundle (konten statis), hanya koleksi yang ditimpa oleh nilai remote.
 */
function mergedFrom(remote: ContentCollections, fresh: ContentState): ContentState {
	return {
		...fresh,
		services: remote.services,
		projects: remote.projects,
		posts: remote.posts
	};
}

function readLang(): Lang {
	// Baseline awal selalu 'en' agar identik antara SSR dan Client saat inisialisasi modul.
	// Bahasa situs publik ditentukan URL (/ = en, /id = id) via [[lang]]/+layout.ts.
	return 'en';
}

/* ---- master data (shared, tanpa dimensi bahasa) ---- */

export interface MasterData {
	techStacks: MasterItem[];
	postCategories: MasterItem[];
	projectCategories: MasterItem[];
}

const masterDefaults = (): MasterData => ({
	techStacks: clone(defaultTechStacks),
	postCategories: clone(defaultPostCategories),
	projectCategories: clone(defaultProjectCategories)
});

/**
 * Master data — sumber nama untuk resolve slug → name di seluruh situs.
 * Fallback: data bundle statis; ditimpa data API saat `hydrateMasterFromApi`
 * dipanggil (layout SSR) sehingga CRUD admin langsung terlihat.
 */
export const master = $state<MasterData>(masterDefaults());

export function hydrateMasterFromApi(remote: MasterData) {
	master.techStacks = remote.techStacks;
	master.postCategories = remote.postCategories;
	master.projectCategories = remote.projectCategories;
}

/**
 * Per-language content state — in-memory source of truth. Ditanam dari data
 * bundle, lalu ditimpa konten API saat `hydrateFromApi` dipanggil (layout SSR).
 */
const backing: Record<Lang, ContentState> = { en: defaults(), id: defaultsId() };

/** Current UI language — 'en' (root URLs) or 'id' (/id/* URLs). */
export const lang = $state<{ value: Lang }>({ value: readLang() });

/**
 * Point the reactive `content` store at the active language's backing data.
 *
 * Penting: `content` harus punya objek target SENDIRI (bukan `backing[...]`
 * itu sendiri). `$state(obj)` membuat proxy dari objek yang diberikan (tidak
 * menyalin), jadi jika `content` diinisialisasi dari `backing[lang.value]`,
 * assignment `content.site = src.site` akan menulis TEMBUS ke objek backing
 * bahasa SEBELUMNYA dan mengkorup data bahasa itu — bahasa tidak bisa lagi
 * dialihkan. Dengan target terpisah, assignment per-field hanya menimpa field
 * content sendiri; edit admin tetap menulis ke backing via referensi bersama.
 */
function applyBacking() {
	const src = backing[lang.value];
	content.site = src.site;
	content.copy = src.copy;
	content.ui = src.ui;
	content.services = src.services;
	content.projects = src.projects;
	content.posts = src.posts;
}

/**
 * Reactive CMS content — the single source of truth for the public site.
 * Reflects the active language; mutate any property (e.g. `content.site.name`)
 * to update the site live in the current language.
 *
 * Target proxy-nya dibuat dari objek FRESH (bukan dari `backing[...]`) agar
 * assignment di `applyBacking` tidak menulis tembus ke backing bahasa lain.
 */
export const content = $state<ContentState>(lang.value === 'id' ? defaultsId() : defaults());

/**
 * Switch the active language — swaps `content` to the other language's data
 * and persists the choice. Call this from the route layout (URL is the source
 * of truth) or from the language switcher.
 */
export function setLang(next: Lang) {
	if (next === lang.value) return;
	lang.value = next;
	try {
		localStorage.setItem(LANG_KEY, next);
	} catch {
		// storage unavailable — session-only switch
	}
	applyBacking();
}

/**
 * Hydrate koleksi satu bahasa dari API CMS (dipanggil dari layout load saat
 * SSR). Hanya services/projects/posts yang ditimpa — site/copy/ui selalu dari
 * bundle. Konten admin yang belum di-push tidak ikut ditimpa — backing
 * per-bahasa diisi ulang dari remote, dan store aktif hanya di-refresh jika
 * bahasanya sedang aktif.
 */
export function hydrateFromApi(targetLang: Lang, remote: ContentCollections) {
	backing[targetLang] = mergedFrom(remote, targetLang === 'id' ? defaultsId() : defaults());
	if (lang.value === targetLang) {
		applyBacking();
		// Konten API menjadi baseline baru — hindari status "belum disimpan"
		// yang salah saat halaman admin baru dimuat setelah hydration.
		cmsStatus.savedJson = JSON.stringify(content);
	}
}

/** Admin save-status meta: snapshot terakhir yang tersimpan + umpan balik. */
export const cmsStatus = $state<{
	savedJson: string;
	message: string;
	ok: boolean;
	syncing: boolean;
}>({
	savedJson: JSON.stringify(content),
	message: '',
	ok: true,
	syncing: false
});

/** Tandai konten aktif sebagai tersimpan — panggil setelah push ke API sukses. */
export function markContentSaved(message: string) {
	cmsStatus.savedJson = JSON.stringify(content);
	cmsStatus.message = message;
	cmsStatus.ok = true;
	cmsStatus.syncing = false;
}

/** Tandai sedang mengirim konten ke API (untuk state tombol). */
export function markContentSyncing() {
	cmsStatus.syncing = true;
	cmsStatus.message = 'Menyimpan ke API…';
}

/**
 * TIDAK ada cross-tab sync bahasa — sengaja. Bahasa situs publik ditentukan
 * URL (`/` = en, `/id` = id) lewat `setLang` di layout load, jadi dua tab bisa
 * punya bahasa yang BERBEDA dan sah. Sinkronisasi via event `storage` justru
 * membuat tab saling menimpa: saat tab A memuat `/` (menulis 'en'), tab B yang
 * di `/id` ikut berpindah ke en, lalu sebaliknya — title/UI berubah-ubah.
 * localStorage (`LANG_KEY`) tetap ditulis oleh `setLang` sebagai preferensi
 * default saja (dipakai halaman admin yang tidak punya bahasa dari URL),
 * tanpa dipakai untuk memaksa tab lain.
 */

/**
 * Kembalikan konten bahasa aktif ke data bundle (in-memory). Site/copy/ui
 * sudah dari bundle; koleksi dikembalikan ke fallback bundle. Tidak menyentuh
 * API — untuk menerbitkan hasil reset, simpan (push) setelahnya.
 */
export function resetContent() {
	backing[lang.value] = lang.value === 'id' ? defaultsId() : defaults();
	applyBacking();
	markContentSaved('Konten dikembalikan ke default — simpan untuk menerbitkan ke API.');
}

/* ---- lookup helpers ---- */

const allItems = (): DetailItem[] => [...content.services, ...content.projects, ...content.posts];

export function findBySlug(slug: string): DetailItem | undefined {
	return allItems().find((item) => item.slug === slug);
}

/* ---- copy lintas bahasa (admin: "Copy to EN/ID") ---- */

/** Nama koleksi konten — dipakai copy item antar bahasa. */
type ContentCollection = 'services' | 'projects' | 'posts';

const collectionOf = (item: DetailItem): ContentCollection => {
	if (isService(item)) return 'services';
	if (isProject(item)) return 'projects';
	return 'posts';
};

/** Bahasa selain bahasa aktif — target tombol "Copy to …". */
function otherLang(): Lang {
	return lang.value === 'en' ? 'id' : 'en';
}

/**
 * Apakah slug item sudah ada di koleksi bahasa lain — tombol copy nonaktif
 * untuk mencegah duplikat (unique `(lang, slug)` di DB).
 */
export function itemExistsInOtherLang(slug: string, collection: ContentCollection): boolean {
	return backing[otherLang()][collection].some((item) => item.slug === slug);
}

/**
 * Salin item ke bahasa lain (deep clone, slug sama) bila belum ada di sana.
 * Tidak menyentuh API — hasilnya terbit setelah Save changes di bahasa
 * target. Mengembalikan bahasa target, atau null bila slug sudah ada.
 *
 * `backing[targetLang]` diganti dengan objek baru agar array hasil salinan punya
 * referensi baru → `applyBacking` (saat pindah bahasa) memicu re-render.
 */
export function copyItemToOtherLang(item: DetailItem): Lang | null {
	const targetLang = otherLang();
	const collection = collectionOf(item);
	if (backing[targetLang][collection].some((existing) => existing.slug === item.slug)) return null;
	switch (collection) {
		case 'services':
			backing[targetLang] = {
				...backing[targetLang],
				services: [...backing[targetLang].services, clone(item) as Service]
			};
			break;
		case 'projects':
			backing[targetLang] = {
				...backing[targetLang],
				projects: [...backing[targetLang].projects, clone(item) as Project]
			};
			break;
		case 'posts':
			backing[targetLang] = {
				...backing[targetLang],
				posts: [...backing[targetLang].posts, clone(item) as Post]
			};
			break;
	}
	return targetLang;
}

/**
 * Prefix an internal path with `/id` when the active language is Indonesian.
 * `langHref('/')` → `/id`; `langHref('/blog')` → `/id/blog`; EN paths untouched.
 */
export function langHref(path: string): string {
	if (lang.value !== 'id') return path;
	return path === '/' ? '/id' : `/id${path}`;
}

/** Route prefix per item type, language-aware: service → /services, etc. */
export function hrefFor(item: DetailItem): string {
	if ('num' in item) return langHref(`/services/${item.slug}`);
	if ('year' in item) return langHref(`/projects/${item.slug}`);
	return langHref(`/blog/${item.slug}`);
}

export function subFor(item: DetailItem): string {
	if ('summary' in item) return item.summary;
	if ('tagline' in item) return item.tagline;
	return item.excerpt;
}

export function badgeFor(item: DetailItem): string {
	if ('year' in item) return projectCategoryName(item.category);
	if ('num' in item) return item.num;
	return postCategoryName(item.category);
}

export function numFor(item: DetailItem, index: number): string {
	return 'num' in item ? item.num : String(index + 1).padStart(2, '0');
}

/* ---- master resolve helpers (slug → name) ---- */

/** Resolve satu slug tech stack → nama (fallback: slug itu sendiri). */
function techName(slug: string): string {
	return master.techStacks.find((item) => item.slug === slug)?.name ?? slug;
}

/** Resolve daftar slug tech stack → nama (fallback per-slug). */
export function techNames(slugs: string[]): string[] {
	return slugs.map(techName);
}

/** Resolve slug kategori post → nama (fallback: slug itu sendiri). */
export function postCategoryName(slug: string): string {
	return master.postCategories.find((item) => item.slug === slug)?.name ?? slug;
}

/** Resolve slug kategori proyek → nama (fallback: slug itu sendiri). */
export function projectCategoryName(slug: string): string {
	return master.projectCategories.find((item) => item.slug === slug)?.name ?? slug;
}

import type { IconName } from '$lib/components';

/**
 * Pasangan nilai berlabel — bentuk eksplisit pengganti tuple `[string, string]`
 * untuk `features`/`outcomes`/`kpis` (self-documenting, tidak rapuh terhadap
 * posisi index). Nama sama dengan `ValueLabelPair` di API port — satu sumber.
 */
export interface ValueLabelPair {
	value: string;
	label: string;
}

/** Item media untuk galeri dokumentasi pada Works & Services. */
export interface GalleryMediaItem {
	url: string;
	alt: string;
	caption: string;
	tag?: string;
}

/** Langkah proses kerja di About (mis. Discover → Build → Measure). */
export type WorkStep = {
	num: string;
	title: string;
	text: string;
};

export type SocialLink = {
	label: string;
	href: string;
	icon: IconName;
};

export type NavLink = {
	id: string;
	label: string;
};

export type Stat = {
	value: string;
	label: string;
};

export interface SiteConfig {
	name: string;
	handle: string;
	domain: string;
	email: string;
	cv: string;
	location: string;
	tagline: string;
	description: string;
	keywords: string;
	formspreeId: string;
	socials: SocialLink[];
	nav: NavLink[];
	stats: Stat[];
}

/**
 * Identitas situs yang SAMA untuk semua bahasa — satu sumber kebenaran.
 * (name, handle, domain, email, cv, location, socials)
 */
export type SiteIdentity = Pick<
	SiteConfig,
	'name' | 'handle' | 'domain' | 'email' | 'cv' | 'location' | 'socials'
>;

/**
 * Editable page copy. Text wrapped in `~…~` renders as the serif italic
 * highlight (e.g. "Code as ~solutions~.").
 */
/**
 * Editable UI micro-copy — labels, placeholders, section titles and SEO meta
 * that were previously hardcoded inside components.
 */
export interface UiCopy {
	navDownloadCv: string;
	heroWatermark: string;
	heroScroll: string;
	footerBackToTop: string;
	filterAll: string;
	workLiveDemo: string;
	workGithub: string;
	workAllProjects: string;
	servicesAllServices: string;
	blogReadArticle: string;
	blogAllArticles: string;
	formNameLabel: string;
	formEmailLabel: string;
	formSubjectLabel: string;
	formMessageLabel: string;
	formNamePlaceholder: string;
	formEmailPlaceholder: string;
	formSubjectPlaceholder: string;
	formMessagePlaceholder: string;
	formSubmit: string;
	detailBackHome: string;
	detailLiveDemo: string;
	detailGithub: string;
	detailDeliverables: string;
	detailStack: string;
	detailOutcomes: string;
	detailProblem: string;
	detailSolution: string;
	detailKpis: string;
	detailRelated: string;
	detailWhatsIncluded: string;
	detailKeyHighlights: string;
	detailEyebrowService: string;
	detailEyebrowCase: string;
	detailEyebrowBlog: string;
	detailFaq: string;
	detailDocumentation: string;
	detailServiceDocumentation: string;
	detailDocumentationHint: string;
	detailViewCarousel: string;
	detailViewGrid: string;
	detailPreviousSlide: string;
	detailNextSlide: string;
	detailExpandImage: string;
	detailCloseLightbox: string;
	detailZoomIn: string;
	detailZoomOut: string;
	indexBackHome: string;
	/* ---- CV (halaman /cv — ATS resume) ---- */
	cvEyebrow: string;
	cvPrint: string;
	cvBackToSite: string;
	cvPdfHint: string;
	cvAtsBadge: string;
	cvRoleTitle: string;
	cvAvailability: string;
	cvSectionSummary: string;
	cvSectionSkills: string;
	cvSectionProjects: string;
	cvSectionServices: string;
	cvSectionLanguages: string;
	cvHighlightsLabel: string;
	cvKeyResults: string;
	cvImpact: string;
	cvTech: string;
	cvDownloadedAt: string;
	cvPagePreviewLabel: string;
	cvSkillLanguages: string;
	cvSkillFrontend: string;
	cvSkillBackend: string;
	cvSkillCloud: string;
	cvSkillIntegrations: string;
	cvLanguagesLine: string;
	cvMetaTitle: string;
	cvMetaDescription: string;
	metaHomeSuffix: string;
	metaServicesTitle: string;
	metaWorkTitle: string;
	metaBlogTitle: string;
	metaServicesDescription: string;
	metaWorkDescription: string;
	metaBlogDescription: string;
}

export interface PageCopy {
	heroBadge: string;
	heroTitle: string;
	heroSubtitle: string;
	heroCtaWork: string;
	heroCtaProject: string;
	eyebrowAbout: string;
	titleAbout: string;
	eyebrowToolchain: string;
	titleStack: string;
	eyebrowServices: string;
	titleServices: string;
	eyebrowWork: string;
	titleWork: string;
	eyebrowBlog: string;
	titleBlog: string;
	eyebrowContact: string;
	titleContact: string;
	aboutPhilosophy: string;
	/** Kalimat pengenalan personal singkat ("Hi, I'm rizzz.dev — …"). */
	aboutIntro: string;
	aboutBody: string;
	eyebrowHowWork: string;
	titleHowWork: string;
	howWorkSteps: WorkStep[];
	contactIntro: string;
	contactIntroBody: string;
	detailCtaTitle: string;
	detailCtaText: string;
	servicesIndexEyebrow: string;
	servicesIndexHeading: string;
	servicesIndexEmphasis: string;
	servicesIndexTagline: string;
	servicesIndexGroupTitle: string;
	workIndexEyebrow: string;
	workIndexHeading: string;
	workIndexEmphasis: string;
	workIndexTagline: string;
	workIndexGroupTitle: string;
	blogIndexEyebrow: string;
	blogIndexHeading: string;
	blogIndexEmphasis: string;
	blogIndexTagline: string;
	blogIndexGroupTitle: string;
}

/**
 * Slug kategori proyek — referensi master `projectCategories` (mis. 'fullstack').
 * Bisa bertambah via CMS; tipe tidak dibatasi agar kategori baru tetap valid.
 */
export type ProjectCategory = string;

export interface Service {
	slug: string;
	num: string;
	title: string;
	tagline: string;
	blurb: string;
	tags: string[];
	intro: string[];
	features: ValueLabelPair[];
	deliverables: string[];
	stack: string[];
	outcomes: ValueLabelPair[];
	related: string[];
	/** Path relatif thumbnail (`/uploads/...`); kosong = fallback visual. */
	thumbnail?: string;
	/** Galeri gambar dokumentasi layanan untuk carousel/lightbox publik. */
	gallery?: GalleryMediaItem[];
}

export interface Project {
	slug: string;
	/** Slug referensi master projectCategories (mis. 'fullstack'). */
	category: ProjectCategory;
	year: string;
	title: string;
	summary: string;
	/** Problem statement — inti narasi case study (branding problem-solving). */
	problem: string;
	/** Rancangan solusi — paragraf pendekatan penyelesaian. */
	solution: string[];
	/** KPI solusi — hasil terukur yang dibuktikan. */
	kpis: ValueLabelPair[];
	features: ValueLabelPair[];
	stack: string[];
	links: { demo: string; github: string };
	related: string[];
	/** Path relatif thumbnail (`/uploads/...`); kosong = fallback visual. */
	thumbnail?: string;
	/** Galeri gambar dokumentasi proyek untuk carousel/lightbox publik. */
	gallery?: GalleryMediaItem[];
	/**
	 * Proyek "selected" — dipilih manual di admin (tab Selected): tampil di
	 * seksi Selected Work halaman utama DAN di halaman CV (`/cv`). Opsional
	 * agar data lama yang belum punya field tetap valid; default false.
	 */
	selected?: boolean;
}

export type Faq = {
	q: string;
	a: string;
};

export interface Post {
	slug: string;
	/** Status publikasi (opsional pada fallback statis; default PUBLISHED). */
	status?: 'DRAFT' | 'PUBLISHED';
	/** Slug referensi master postCategories (mis. 'performance'). */
	category: string;
	date: string;
	title: string;
	excerpt: string;
	body: string[];
	related: string[];
	/** Optional Q&A list — rendered as a FAQ section and FAQPage structured data. */
	faq?: Faq[];
	/** Path relatif thumbnail (`/uploads/...`); kosong = fallback visual. */
	thumbnail?: string;
}

export type DetailItem = Service | Project | Post;

export function isPost(item: DetailItem): item is Post {
	return 'body' in item;
}

export function isService(item: DetailItem): item is Service {
	return 'num' in item;
}

export function isProject(item: DetailItem): item is Project {
	return 'year' in item;
}

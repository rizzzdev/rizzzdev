import type { MasterItem, Project, Service, SiteConfig, UiCopy } from '$lib/data';
import type { Lang } from '$lib/features/cms';

/**
 * Fitur CV — derivasi & format dokumen ATS resume (halaman `/[[lang]]/cv`).
 *
 * SoC: semua logika presentasi CV (seleksi proyek, pengelompokan skill, item
 * kontak, sorotan ringkas, JSON-LD Resume) ada di sini sebagai fungsi MURNI —
 * komponen halaman hanya menyalurkan data dari store CMS dan merender hasilnya.
 * Label dokumen (judul seksi, tombol) adalah UI copy → `src/lib/data/ui(-id).ts`
 * (sesuai aturan arsitektur: site/copy/ui = konten statis bundle).
 */

/** Grup skill CV — pemetaan presentasi, bukan taksonomi master. */
export type CvSkillGroupKey = 'languages' | 'frontend' | 'backend' | 'cloud' | 'integrations';

/** Peta role master tech stack → grup skill CV (urutan tampilan tetap). */
const ROLE_GROUP: Record<string, CvSkillGroupKey> = {
	Language: 'languages',
	Runtime: 'languages',
	Framework: 'frontend',
	'UI Library': 'frontend',
	Styling: 'frontend',
	Animation: 'frontend',
	'UI Development': 'frontend',
	'Data Visualization': 'frontend',
	Testing: 'frontend',
	Realtime: 'backend',
	Database: 'backend',
	ORM: 'backend',
	Cache: 'backend',
	API: 'backend',
	Streaming: 'backend',
	Cloud: 'cloud',
	Deployment: 'cloud',
	'Edge Network': 'cloud',
	Infrastructure: 'cloud',
	Monitoring: 'cloud',
	Containers: 'cloud',
	'Version Control': 'cloud',
	Payments: 'integrations',
	CMS: 'integrations'
};

const GROUP_ORDER: CvSkillGroupKey[] = [
	'languages',
	'frontend',
	'backend',
	'cloud',
	'integrations'
];

/** Kunci label UI utk nama grup (cvSkill*). */
export type CvSkillLabelKey =
	| 'cvSkillLanguages'
	| 'cvSkillFrontend'
	| 'cvSkillBackend'
	| 'cvSkillCloud'
	| 'cvSkillIntegrations';

const SKILL_LABEL_KEY: Record<CvSkillGroupKey, CvSkillLabelKey> = {
	languages: 'cvSkillLanguages',
	frontend: 'cvSkillFrontend',
	backend: 'cvSkillBackend',
	cloud: 'cvSkillCloud',
	integrations: 'cvSkillIntegrations'
};

/** Urutan tampilan grup → kunci label UI (cvSkill*). */
export const skillGroupLabelKey = (key: CvSkillGroupKey): CvSkillLabelKey => SKILL_LABEL_KEY[key];

/**
 * Kelompokkan tech stack master (slug → nama) per grup skill CV berdasarkan
 * role master. Role tak dikenal jatuh ke grup 'integrations' (fallback aman).
 */
export function cvSkillGroups(
	techStacks: MasterItem[]
): { key: CvSkillGroupKey; names: string[] }[] {
	const byGroup = new Map<CvSkillGroupKey, string[]>();
	for (const stack of techStacks) {
		const key = ROLE_GROUP[stack.role ?? ''] ?? 'integrations';
		const names = byGroup.get(key) ?? [];
		names.push(stack.name);
		byGroup.set(key, names);
	}
	return GROUP_ORDER.filter((key) => byGroup.has(key)).map((key) => ({
		key,
		names: byGroup.get(key) as string[]
	}));
}

/**
 * Urutkan proyek untuk CV: tahun terbaru dulu (stabil — tahun sama mengikuti
 * urutan array). Seleksi `selected` ditangani satu sumber di
 * features/portfolio (`selectedProjects`) — dipakai beranda & CV (DRY).
 */
export function cvSortedProjects(projects: Project[]): Project[] {
	return [...projects].sort(
		(firstProject, secondProject) => Number(secondProject.year) - Number(firstProject.year)
	);
}

/** Rentang tahun proyek — "(2023 — 2025)"; '' bila tidak ada tahun valid. */
export function cvPeriod(projects: Project[]): string {
	const years = projects
		.map((project) => Number(project.year))
		.filter((year) => !Number.isNaN(year))
		.sort((firstYear, secondYear) => firstYear - secondYear);
	if (years.length === 0) return '';
	if (years[0] === years[years.length - 1]) return `(${years[0]})`;
	return `(${years[0]} — ${years[years.length - 1]})`;
}

const socialShort = (href: string): string =>
	href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const domainShort = (domain: string): string =>
	domain.replace(/^https?:\/\//, '').replace(/\/$/, '');

/** Item kontak terstruktur untuk CV PDF (teks ramah ATS + tautan dapat diklik). */
export interface CvContactItem {
	label: string;
	href: string | null;
}

/**
 * Susun daftar item kontak CV: lokasi, email (mailto:), socials http, dan domain.
 * Menghasilkan label bersih yang sekaligus aman dibaca parser ATS dan bisa
 * diklik HR di dokumen PDF hasil cetak browser.
 */
export function cvContactItems(site: SiteConfig): CvContactItem[] {
	const items: CvContactItem[] = [];
	if (site.location.trim()) {
		items.push({ label: site.location.trim(), href: null });
	}
	if (site.email.trim()) {
		items.push({ label: site.email.trim(), href: `mailto:${site.email.trim()}` });
	}
	for (const social of site.socials) {
		if (social.href.startsWith('http')) {
			items.push({ label: socialShort(social.href), href: social.href });
		}
	}
	if (site.domain.trim()) {
		items.push({ label: domainShort(site.domain), href: site.domain.trim() });
	}
	return items;
}

/**
 * Baris kontak teks datar — lokasi · email · socials http · domain.
 * Memanfaatkan `cvContactItems` sebagai satu sumber kebenaran.
 */
export function cvContactLine(site: SiteConfig, sep: string): string {
	return cvContactItems(site)
		.map((item) => item.label)
		.join(sep);
}

/**
 * Susun baris peran & sinyal pengalaman untuk bagian paling atas CV
 * (memenuhi jendela pindai HR 3 detik pada sepertiga atas halaman).
 */
export function cvRoleLine(
	roleTitle: string,
	yearsExperience: string,
	availability: string,
	lang: Lang
): string {
	const experiencePart =
		lang === 'id' ? `Pengalaman ${yearsExperience} Tahun` : `${yearsExperience} Years Experience`;
	return [roleTitle, experiencePart, availability].filter(Boolean).join(' · ');
}

/**
 * Saring metrik sorotan situs yang bernilai nyata (abaikan nilai kosong / '0')
 * agar hanya bukti terukur yang tampil pada ringkasan atas CV.
 */
export function cvSummaryHighlights(stats: { value: string; label: string }[]): string[] {
	return stats
		.filter((statItem) => statItem.value.trim() !== '' && statItem.value.trim() !== '0')
		.map((statItem) => `${statItem.value.trim()} ${statItem.label.trim()}`);
}

/** Resolve slug tech stack → nama display (fallback: slug itu sendiri). */
export function cvTechNames(slugs: string[], techStacks: MasterItem[]): string[] {
	return slugs.map((slug) => techStacks.find((stack) => stack.slug === slug)?.name ?? slug);
}

/** Bahan dokumen CV — disusun halaman dari store CMS, dipakai render PDF + JSON-LD. */
export interface CvDoc {
	lang: Lang;
	site: SiteConfig;
	ui: UiCopy;
	/** Judul profesi (konsisten dgn `personJsonLd.jobTitle` di site.ts). */
	title: string;
	/** Subjudul — tagline situs bahasa aktif. */
	subtitle: string;
	/** Ringkasan profil (disusun dari copy About). */
	summary: string;
	/**
	 * Proyek untuk CV: `selectedProjects()` (features/portfolio) lalu
	 * `cvSortedProjects()` — seleksi & urutan sudah diterapkan caller.
	 */
	projects: Project[];
	services: Service[];
	skills: { key: CvSkillGroupKey; names: string[] }[];
	techStacks: MasterItem[];
}

/** Format tanggal & jam unduh sesuai bahasa dokumen (mis. "Dec 30, 2026, 13:05"). */
export const formatCvDownloadTimestamp = (lang: Lang, date = new Date()): string =>
	date.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		hour12: false
	});

const escapeCssString = (rawValue: string): string =>
	rawValue
		.replace(/\\/g, '\\\\')
		.replace(/"/g, '\\"')
		.replace(/[\r\n]/g, ' ');

/**
 * Susun aturan CSS `@page` untuk cetak PDF:
 * - Mengosongkan header bawaan browser (`@top-left`, `@top-center`, `@top-right`)
 * - Menampilkan waktu unduh di pojok kiri bawah (`@bottom-left`)
 * - Menampilkan nomor halaman (`1 / 3`) di pojok kanan bawah (`@bottom-right`)
 */
export function buildCvPrintPageCss(footerDownloadedText: string): string {
	const safeFooter = escapeCssString(footerDownloadedText);
	return `@page {
	size: A4;
	margin: 13mm 15mm 16mm 15mm;
	@top-left {
		content: "";
	}
	@top-center {
		content: "";
	}
	@top-right {
		content: "";
	}
	@bottom-left {
		content: "${safeFooter}";
		font-family: Arial, Helvetica, sans-serif;
		font-size: 8.5pt;
		color: #444444;
	}
	@bottom-right {
		content: counter(page) " / " counter(pages);
		font-family: Arial, Helvetica, sans-serif;
		font-size: 8.5pt;
		color: #444444;
	}
}`;
}

/** JSON-LD Resume (schema.org) untuk halaman CV — SEO / struktur data. */
export function cvJsonLd(doc: CvDoc): object {
	const { site } = doc;
	const [locality] = site.location.split(',').map((part) => part.trim());
	return {
		'@context': 'https://schema.org',
		'@type': 'Resume',
		'@id': `${site.domain}/cv`,
		name: site.name,
		jobTitle: doc.title,
		description: doc.summary,
		url: site.domain,
		email: `mailto:${site.email}`,
		address: {
			'@type': 'PostalAddress',
			addressLocality: locality || site.location,
			addressCountry: 'ID'
		},
		sameAs: site.socials.map((social) => social.href).filter((href) => href.startsWith('http')),
		skills: doc.skills.flatMap((group) => group.names),
		workExample: doc.projects.map((project) => ({
			'@type': 'CreativeWork',
			name: project.title,
			dateCreated: project.year,
			description: project.summary,
			keywords: cvTechNames(project.stack, doc.techStacks).join(', ')
		}))
	};
}

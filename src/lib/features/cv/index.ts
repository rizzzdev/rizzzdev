import type { MasterItem, Project, Service, SiteConfig, UiCopy } from '$lib/data';
import type { Lang } from '$lib/features/cms';
import { splitParagraphs } from '$lib/features/portfolio/text';

/**
 * Fitur CV — derivasi & format dokumen ATS resume (halaman `/[[lang]]/cv`).
 *
 * SoC: semua logika presentasi CV (seleksi proyek, pengelompokan skill, teks
 * polos ATS, JSON-LD Resume) ada di sini sebagai fungsi MURNI — komponen
 * halaman hanya menyalurkan data dari store CMS dan merender hasilnya.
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
	return [...projects].sort((a, b) => Number(b.year) - Number(a.year));
}

/** Rentang tahun proyek — "(2023 — 2025)"; '' bila tidak ada tahun valid. */
export function cvPeriod(projects: Project[]): string {
	const years = projects
		.map((project) => Number(project.year))
		.filter((year) => !Number.isNaN(year))
		.sort((a, b) => a - b);
	if (years.length === 0) return '';
	return `(${years[0]} — ${years[years.length - 1]})`;
}

const socialShort = (href: string): string =>
	href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const domainShort = (domain: string): string =>
	domain.replace(/^https?:\/\//, '').replace(/\/$/, '');

/**
 * Baris kontak — lokasi · email · socials http · domain. `sep` '·' (layar) /
 * '|' (txt). Social non-http (mis. `mailto:`) dilewati — email sudah terdaftar
 * sendiri; filter http konsisten dgn `sameAs` di layout (satu pola).
 */
export function cvContactLine(site: SiteConfig, sep: string): string {
	return [
		site.location,
		site.email,
		...site.socials
			.filter((social) => social.href.startsWith('http'))
			.map((social) => socialShort(social.href)),
		domainShort(site.domain)
	]
		.filter(Boolean)
		.join(sep);
}

/** Resolve slug tech stack → nama display (fallback: slug itu sendiri). */
export function cvTechNames(slugs: string[], techStacks: MasterItem[]): string[] {
	return slugs.map((slug) => techStacks.find((stack) => stack.slug === slug)?.name ?? slug);
}

const kpiText = (project: Project, sep: string): string =>
	project.kpis.map((kpi) => `${kpi.value} ${kpi.label}`).join(sep);

/** Bahan dokumen CV — disusun halaman dari store CMS, dipakai render + txt + JSON-LD. */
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

/** Format tanggal pendek sesuai bahasa dokumen (mis. "Mar 3, 2026"). */
export const formatCvDate = (lang: Lang, date = new Date()): string =>
	date.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric'
	});

/**
 * Versi teks polos CV — format paling aman untuk ATS parser (tanpa tabel,
 * tanpa kolom, heading standar, tanggal standar).
 */
export function cvTxt(doc: CvDoc): string {
	const { ui, site } = doc;
	const lines: string[] = [];
	lines.push(site.name.toUpperCase());
	lines.push(doc.title);
	lines.push(doc.subtitle);
	lines.push('');
	lines.push(cvContactLine(site, ' | '));
	lines.push('');

	lines.push(ui.cvSectionSummary.toUpperCase());
	lines.push(doc.summary);
	lines.push('');

	lines.push(ui.cvSectionSkills.toUpperCase());
	for (const group of doc.skills) {
		lines.push(`${ui[skillGroupLabelKey(group.key)]}: ${group.names.join(', ')}`);
	}
	lines.push('');

	lines.push(`${ui.cvSectionProjects.toUpperCase()} ${cvPeriod(doc.projects)}`);
	lines.push('');
	for (const project of doc.projects) {
		lines.push(`${project.title} | ${project.category} | ${project.year}`);
		lines.push(splitParagraphs(project.summary)[0] ?? project.summary);
		lines.push(`${ui.cvKeyResults} ${kpiText(project, '; ')}`);
		lines.push(`${ui.cvImpact} ${project.solution[0] ?? ''}`);
		lines.push(`${ui.cvTech} ${cvTechNames(project.stack, doc.techStacks).join(', ')}`);
		lines.push('');
	}

	lines.push(ui.cvSectionServices.toUpperCase());
	for (const service of doc.services) {
		lines.push(`${service.title}: ${service.tagline}`);
	}
	lines.push('');

	lines.push(ui.cvSectionLanguages.toUpperCase());
	lines.push(ui.cvLanguagesLine);
	lines.push('');

	lines.push(`${ui.cvFooter} — rizzz.dev · ${ui.cvUpdated} ${formatCvDate(doc.lang)}`);

	return lines.join('\n');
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

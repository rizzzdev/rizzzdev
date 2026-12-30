/**
 * Generate CV PDF asli dari data situs — menggantikan placeholder lama.
 *
 * Isi dokumen menyamai halaman `/cv` (data fallback + derivasi fitur CV):
 * nama/title/kontak, ringkasan (copy About), skill (master tech stack),
 * proyek terpilih (selected, urutan tahun terbaru), services, bahasa.
 * Format PDF teks polos (Helvetica) — paling aman untuk parser ATS.
 *
 * Jalankan dari root repo:
 *   npx tsx scripts/generate-cv-pdf.ts
 * (tsx dipakai agar import TS + alias `$lib` ter-resolve; tanpa dependency baru.)
 *
 * Catatan: derivasi CV di bawah adalah replika logika `src/lib/features/cv`
 * (halaman /cv) — jaga sinkron jika fitur CV berubah.
 */
import { writeFileSync } from 'node:fs';
import { site, copy, ui, services, projects, techStacks } from '$lib/data';
import type { Project, MasterItem } from '$lib/data';

// ---------------------------------------------------------------------------
// Replika derivasi fitur CV (sinkron dengan src/lib/features/cv/index.ts)
// ---------------------------------------------------------------------------

const ROLE_GROUP: Record<string, string> = {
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

const GROUP_ORDER = ['languages', 'frontend', 'backend', 'cloud', 'integrations'];

function skillGroups(techStacks: MasterItem[]): { key: string; names: string[] }[] {
	const byGroup = new Map<string, string[]>();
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

const selectedProjects = (projects: Project[]): Project[] =>
	projects.filter((project) => project.selected);

const sortedByYearDesc = (projects: Project[]): Project[] =>
	[...projects].sort((a, b) => Number(b.year) - Number(a.year));

function periodOf(projects: Project[]): string {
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

function contactLine(): string {
	return [
		site.location,
		site.email,
		...site.socials
			.filter((social) => social.href.startsWith('http'))
			.map((social) => socialShort(social.href)),
		domainShort(site.domain)
	]
		.filter(Boolean)
		.join(' | ');
}

function techNames(slugs: string[], techStacks: MasterItem[]): string[] {
	return slugs.map((slug) => techStacks.find((stack) => stack.slug === slug)?.name ?? slug);
}

const groupLabel = (key: string): string => {
	const labels: Record<string, string> = {
		languages: ui.cvSkillLanguages,
		frontend: ui.cvSkillFrontend,
		backend: ui.cvSkillBackend,
		cloud: ui.cvSkillCloud,
		integrations: ui.cvSkillIntegrations
	};
	return labels[key] ?? key;
};

const downloadedTimestamp = (): string =>
	new Date().toLocaleString('en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		hour12: false
	});

// ---------------------------------------------------------------------------
// Susun teks dokumen CV (sinkron dengan /cv)
// ---------------------------------------------------------------------------

function buildLines(): { text: string; size: number; bold: boolean; gapAfter?: boolean }[] {
	const lines: { text: string; size: number; bold: boolean; gapAfter?: boolean }[] = [];
	const push = (text: string, size = 10, bold = false, gapAfter = false) =>
		lines.push({ text, size, bold, gapAfter });

	const cvProjects = sortedByYearDesc(selectedProjects(projects));
	const skills = skillGroups(techStacks);
	const summary = `${copy.aboutIntro} ${copy.aboutBody}`.replace(/~/g, '');

	push(site.name.toUpperCase(), 20, true);
	push('Fullstack Web Developer', 12, true);
	push(site.tagline, 10, false);
	push(contactLine(), 10, false, true);

	push(ui.cvSectionSummary.toUpperCase(), 11, true);
	push(summary, 10, false, true);

	push(ui.cvSectionSkills.toUpperCase(), 11, true);
	for (const group of skills) {
		push(`${groupLabel(group.key)}: ${group.names.join(', ')}`, 10, false);
	}
	push('', 10, false, true);

	push(`${ui.cvSectionProjects.toUpperCase()} ${periodOf(cvProjects)}`, 11, true);
	for (const project of cvProjects) {
		push(`${project.title} | ${project.category} | ${project.year}`, 10, true);
		push(project.summary, 10, false);
		const kpis = project.kpis.map((kpi) => `${kpi.value} ${kpi.label}`).join('; ');
		if (kpis) push(`${ui.cvKeyResults} ${kpis}`, 10, false);
		if (project.solution[0]) push(`${ui.cvImpact} ${project.solution[0]}`, 10, false);
		const tech = techNames(project.stack, techStacks).join(', ');
		if (tech) push(`${ui.cvTech} ${tech}`, 10, false);
		push('', 10, false);
	}

	push(ui.cvSectionServices.toUpperCase(), 11, true);
	for (const service of services) {
		push(`${service.title}: ${service.tagline}`, 10, false);
	}
	push('', 10, false, true);

	push(ui.cvSectionLanguages.toUpperCase(), 11, true);
	push(ui.cvLanguagesLine, 10, false, true);

	return lines;
}

// ---------------------------------------------------------------------------
// Render PDF teks polos multi-halaman (tanpa library)
// ---------------------------------------------------------------------------

const FONT = 'Helvetica';
const BOLD_FONT = 'Helvetica-Bold';
const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 50;
const LINE_HEIGHT = 14;
const CHARS_PER_LINE = 96;

const escapePdf = (text: string): string =>
	text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

function wrap(text: string, max = CHARS_PER_LINE): string[] {
	const lines: string[] = [];
	for (const raw of text.split('\n')) {
		let remaining = raw;
		while (remaining.length > max) {
			let cut = remaining.lastIndexOf(' ', max);
			if (cut <= 0) cut = max;
			lines.push(remaining.slice(0, cut));
			remaining = remaining.slice(cut).trimStart();
		}
		lines.push(remaining);
	}
	return lines;
}

function buildContentStreams(
	lines: { text: string; size: number; bold: boolean; gapAfter?: boolean }[]
): { stream: string; pageNumber: number }[] {
	const pages: { stream: string; pageNumber: number }[] = [];
	let stream = '';
	let y = PAGE_HEIGHT - MARGIN;

	const newPage = () => {
		pages.push({ stream, pageNumber: pages.length + 1 });
		stream = '';
		y = PAGE_HEIGHT - MARGIN;
	};

	const emit = (text: string, size: number, bold: boolean) => {
		if (y < MARGIN) newPage();
		const font = bold ? BOLD_FONT : FONT;
		stream += `BT /${font} ${size} Tf ${MARGIN} ${y} Td (${escapePdf(text)}) Tj ET\n`;
		y -= Math.max(LINE_HEIGHT, size + 6);
	};

	for (const line of lines) {
		if (line.text === '') {
			y -= LINE_HEIGHT;
			continue;
		}
		for (const wrapped of wrap(line.text)) emit(wrapped, line.size, line.bold);
		if (line.gapAfter) y -= LINE_HEIGHT;
	}
	if (stream) pages.push({ stream, pageNumber: pages.length + 1 });
	return pages;
}

function renderPdf(
	content: { text: string; size: number; bold: boolean; gapAfter?: boolean }[]
): string {
	const pages = buildContentStreams(content);
	const objects: { body: string }[] = [];

	objects.push({
		body: '<< /Type /Catalog /Pages 2 0 R >>'
	});
	objects.push({
		body: `<< /Type /Pages /Kids [${pages
			.map((page) => `${3 + (page.pageNumber - 1) * 2} 0 R`)
			.join(' ')}] /Count ${pages.length} >>`
	});

	const fontResource = `<< /Font << /${FONT} ${2 + pages.length * 2 + 1} 0 R /${BOLD_FONT} ${
		2 + pages.length * 2 + 2
	} 0 R >> >>`;

	const totalPages = pages.length;
	const footerTimestamp = `${ui.cvDownloadedAt}: ${downloadedTimestamp()}`;

	for (const page of pages) {
		const pageObjectIndex = 3 + (page.pageNumber - 1) * 2;
		const contentObjectIndex = pageObjectIndex + 1;
		const footerStream =
			`BT /${FONT} 8.5 Tf ${MARGIN} 26 Td (${escapePdf(footerTimestamp)}) Tj ET\n` +
			`BT /${FONT} 8.5 Tf ${PAGE_WIDTH - MARGIN - 42} 26 Td (${escapePdf(`${page.pageNumber} / ${totalPages}`)}) Tj ET\n`;
		const fullStream = `${page.stream}${footerStream}`;
		objects[pageObjectIndex - 1] = {
			body: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Contents ${contentObjectIndex} 0 R /Resources ${fontResource} >>`
		};
		const encoded = Buffer.from(fullStream, 'utf8');
		objects[contentObjectIndex - 1] = {
			body: `<< /Length ${encoded.length} >>\nstream\n${fullStream}endstream`
		};
	}
	objects.push({ body: `<< /Type /Font /Subtype /Type1 /BaseFont /${FONT} >>` });
	objects.push({ body: `<< /Type /Font /Subtype /Type1 /BaseFont /${BOLD_FONT} >>` });

	let pdf = '%PDF-1.4\n';
	const xref: number[] = [];
	for (let i = 0; i < objects.length; i++) {
		xref.push(Buffer.byteLength(pdf, 'utf8'));
		pdf += `${i + 1} 0 obj\n${objects[i].body}\nendobj\n`;
	}
	const xrefStart = Buffer.byteLength(pdf, 'utf8');
	pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
	for (const offset of xref) {
		pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
	}
	pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
	return pdf;
}

// ---------------------------------------------------------------------------

const pdf = renderPdf(buildLines());
writeFileSync('static/cv.pdf', pdf);
console.log(
	`static/cv.pdf ditulis: ${Buffer.byteLength(pdf, 'utf8')} bytes, dokumen CV asli dari data situs.`
);

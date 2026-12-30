<script lang="ts">
	import { Button, JsonLd } from '$lib/components';
	import { content, lang, master, projectCategoryName } from '$lib/features/cms';
	import {
		cvContactLine,
		cvPeriod,
		cvSkillGroups,
		cvSortedProjects,
		cvTechNames,
		cvJsonLd,
		cvTxt,
		formatCvDate,
		skillGroupLabelKey,
		type CvDoc
	} from '$lib/features/cv';
	import { selectedProjects, splitParagraphs } from '$lib/features/portfolio';
	import { jsonLdString } from '$lib/data';

	// Dokumen CV — derivasi murni dari store CMS. Seleksi `selected` satu sumber
	// di features/portfolio (beranda + CV), urutan CV: tahun terbaru dulu.
	const cvProjects = $derived(cvSortedProjects(selectedProjects(content.projects)));
	const skills = $derived(cvSkillGroups(master.techStacks));

	// Ringkasan profil = copy About (aboutIntro + aboutBody) — tanpa penanda
	// highlight `~…~` (dipakai halaman situs, tidak untuk teks ATS).
	const summary = $derived(
		`${content.copy.aboutIntro} ${content.copy.aboutBody}`.replace(/~/g, '')
	);

	const doc = $derived<CvDoc>({
		lang: lang.value,
		site: content.site,
		ui: content.ui,
		title: 'Fullstack Web Developer',
		subtitle: content.site.tagline,
		summary,
		projects: cvProjects,
		services: content.services,
		skills,
		techStacks: master.techStacks
	});

	const resumeJsonLd = $derived(jsonLdString(cvJsonLd(doc)));

	const updatedText = $derived(formatCvDate(lang.value));

	const kpiText = (value: string, label: string): string => `${value} ${label}`.trim();

	/** Unduh versi teks polos (paling aman untuk ATS parser). */
	function downloadTxt() {
		const blob = new Blob([cvTxt(doc)], { type: 'text/plain;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const anchor = document.createElement('a');
		anchor.href = url;
		anchor.download = `cv-${content.site.handle}-${lang.value}-${new Date()
			.toISOString()
			.slice(0, 10)}.txt`;
		document.body.appendChild(anchor);
		anchor.click();
		anchor.remove();
		URL.revokeObjectURL(url);
	}
</script>

<svelte:head>
	<title>{content.ui.cvMetaTitle} — {content.site.name}</title>
	<meta name="description" content={content.ui.cvMetaDescription} />
	<meta property="og:title" content={`${content.ui.cvMetaTitle} — ${content.site.name}`} />
	<meta property="og:description" content={content.ui.cvMetaDescription} />
	<meta name="twitter:title" content={`${content.ui.cvMetaTitle} — ${content.site.name}`} />
	<meta name="twitter:description" content={content.ui.cvMetaDescription} />
	<JsonLd data={resumeJsonLd} />
</svelte:head>

<section class="section min-h-svh">
	<div class="container-lux">
		<header class="flex flex-wrap items-end justify-between gap-6">
			<div>
				<span class="eyebrow">{content.ui.cvEyebrow}</span>
				<h1 class="section-title">
					{content.site.name} — <em>CV</em>
				</h1>
				<p class="cv-hint mt-4 max-w-xl text-ink-mute lg:max-w-2xl">{content.ui.cvSelectionHint}</p>
			</div>
			<div class="cv-toolbar flex flex-wrap items-center gap-4">
				<Button href="/" variant="ghost">{content.ui.cvBackToSite}</Button>
				<Button variant="outline" onclick={downloadTxt} icon="download">
					{content.ui.cvDownloadTxt}
				</Button>
				<Button onclick={() => window.print()} icon="download">{content.ui.cvPrint}</Button>
			</div>
		</header>

		<!-- ============ PAPER — satu kolom, font standar, ATS-safe ============ -->
		<article class="cv-paper" aria-label="CV">
			<header class="cv-header">
				<div class="cv-name">{content.site.name}</div>
				<div class="cv-title">{doc.title}</div>
				<div class="cv-subtitle">{doc.subtitle}</div>
				<div class="cv-contact">{cvContactLine(content.site, ' · ')}</div>
			</header>

			<section class="cv-section">
				<h2 class="cv-h2">{content.ui.cvSectionSummary}</h2>
				<p class="cv-summary">{doc.summary}</p>
			</section>

			<section class="cv-section">
				<h2 class="cv-h2">{content.ui.cvSectionSkills}</h2>
				{#each skills as group (group.key)}
					<p class="cv-skill-row">
						<strong>{content.ui[skillGroupLabelKey(group.key)]}:</strong>
						{group.names.join(', ')}
					</p>
				{/each}
			</section>

			<section class="cv-section">
				<h2 class="cv-h2">
					{content.ui.cvSectionProjects} <span class="cv-period">{cvPeriod(cvProjects)}</span>
				</h2>
				{#each cvProjects as project (project.slug)}
					<div class="cv-project">
						<div class="cv-project-head">
							<span class="cv-project-title">{project.title}</span>
							<span class="cv-project-meta"
								>{projectCategoryName(project.category)} · {project.year}</span
							>
						</div>
						<p>{splitParagraphs(project.summary)[0] ?? project.summary}</p>
						<p>
							<strong>{content.ui.cvKeyResults}</strong>
							{project.kpis.map((kpi) => kpiText(kpi.value, kpi.label)).join(' · ')}
						</p>
						<p><strong>{content.ui.cvImpact}</strong> {project.solution[0] ?? ''}</p>
						<p>
							<strong>{content.ui.cvTech}</strong>
							{cvTechNames(project.stack, master.techStacks).join(', ')}
						</p>
					</div>
				{/each}
			</section>

			<section class="cv-section">
				<h2 class="cv-h2">{content.ui.cvSectionServices}</h2>
				{#each content.services as service (service.slug)}
					<p class="cv-service-row">
						<strong>{service.title}</strong> — {service.tagline}
					</p>
				{/each}
			</section>

			<section class="cv-section">
				<h2 class="cv-h2">{content.ui.cvSectionLanguages}</h2>
				<p>{content.ui.cvLanguagesLine}</p>
			</section>

			<footer class="cv-footer">
				{content.ui.cvFooter} — rizzz.dev · {content.ui.cvUpdated}
				{updatedText}
			</footer>
		</article>
	</div>
</section>

<style>
	/* ============================================================
	   PAPER — hasil cetak & preview identik: satu kolom, font
	   standar (Arial), tanpa tabel/gambar → aman untuk ATS parser.
	   ============================================================ */
	.cv-paper {
		margin: 40px auto 0;
		max-width: 794px; /* ≈ A4 @ 96dpi */
		background: #ffffff;
		color: #000000;
		padding: 40px 48px;
		border: 1px solid var(--border);
		box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5);
		font-family: Arial, Helvetica, sans-serif;
		font-size: 10.5pt;
		line-height: 1.42;
	}

	.cv-paper,
	.cv-paper * {
		font-family: Arial, Helvetica, sans-serif;
		color: #000000;
	}

	.cv-paper strong {
		font-weight: 700;
	}

	/* header */
	.cv-header {
		border-bottom: 2px solid #000000;
		padding-bottom: 12px;
		margin-bottom: 18px;
	}
	.cv-name {
		font-size: 24pt;
		font-weight: 700;
		line-height: 1.1;
	}
	.cv-title {
		margin-top: 4px;
		font-size: 12.5pt;
		font-weight: 700;
	}
	.cv-subtitle {
		margin-top: 2px;
		color: #333333;
	}
	.cv-contact {
		margin-top: 8px;
		font-size: 9.5pt;
		color: #111111;
	}

	/* seksi */
	.cv-section {
		margin-top: 16px;
	}
	.cv-h2 {
		font-size: 10.5pt;
		font-weight: 700;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		border-bottom: 1px solid #000000;
		padding-bottom: 3px;
		margin-bottom: 8px;
	}
	.cv-period {
		font-weight: 400;
		letter-spacing: 0.04em;
		text-transform: none;
	}
	.cv-skill-row {
		margin-bottom: 4px;
	}

	/* proyek */
	.cv-project {
		margin-bottom: 12px;
	}
	.cv-project-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 2px 12px;
	}
	.cv-project-title {
		font-size: 11pt;
		font-weight: 700;
	}
	.cv-project-meta {
		font-size: 9.5pt;
		font-weight: 700;
		white-space: nowrap;
	}
	.cv-project p {
		margin-top: 2px;
		font-size: 10pt;
	}

	/* layanan + footer */
	.cv-service-row {
		margin-bottom: 5px;
	}
	.cv-footer {
		margin-top: 18px;
		padding-top: 8px;
		border-top: 1px solid #999999;
		font-size: 8.5pt;
		color: #444444;
	}

	/* ============================================================
	   PRINT — A4, putih bersih; chrome situs & toolbar disembunyikan
	   ============================================================ */
	@page {
		size: A4;
		margin: 14mm 16mm;
	}

	@media print {
		:global(body) {
			background: #ffffff !important;
		}
		:global(header.fixed),
		:global(footer),
		:global(.skip-link) {
			display: none !important;
		}
		:global(.section) {
			padding-block: 0;
		}
		:global(.container-lux) {
			padding-inline: 0;
			max-width: none;
		}
		.cv-hint,
		.cv-toolbar {
			display: none !important;
		}
		.cv-paper {
			margin: 0;
			padding: 0;
			border: none;
			box-shadow: none;
			max-width: none;
		}
		.cv-project {
			break-inside: avoid;
		}
	}
</style>

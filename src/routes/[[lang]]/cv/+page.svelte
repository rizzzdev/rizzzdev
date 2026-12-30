<script lang="ts">
	import { tick } from 'svelte';
	import { browser } from '$app/environment';
	import { Button, JsonLd } from '$lib/components';
	import { content, lang, master, projectCategoryName } from '$lib/features/cms';
	import {
		buildCvPrintPageCss,
		cvContactItems,
		cvPeriod,
		cvRoleLine,
		cvSkillGroups,
		cvSortedProjects,
		cvSummaryHighlights,
		cvTechNames,
		cvJsonLd,
		formatCvDownloadTimestamp,
		skillGroupLabelKey,
		type CvDoc
	} from '$lib/features/cv';
	import { selectedProjects, splitParagraphs } from '$lib/features/portfolio';
	import { jsonLdString } from '$lib/data';
	import { yearsSinceStart } from '$lib/data/site-shared';

	// Dokumen CV — derivasi murni dari store CMS. Seleksi `selected` satu sumber
	// di features/portfolio (beranda + CV), urutan CV: tahun terbaru dulu.
	const cvProjects = $derived(cvSortedProjects(selectedProjects(content.projects)));
	const skills = $derived(cvSkillGroups(master.techStacks));
	const contactItems = $derived(cvContactItems(content.site));
	const roleHeadline = $derived(
		cvRoleLine(content.ui.cvRoleTitle, yearsSinceStart(), content.ui.cvAvailability, lang.value)
	);
	const highlights = $derived(cvSummaryHighlights(content.site.stats));

	// Ringkasan profil = copy About (aboutIntro + aboutBody) — tanpa penanda
	// highlight `~…~` (dipakai halaman situs, tidak untuk teks ATS).
	const summary = $derived(
		`${content.copy.aboutIntro} ${content.copy.aboutBody}`.replace(/~/g, '')
	);

	const doc = $derived<CvDoc>({
		lang: lang.value,
		site: content.site,
		ui: content.ui,
		title: content.ui.cvRoleTitle,
		subtitle: content.site.tagline,
		summary,
		projects: cvProjects,
		services: content.services,
		skills,
		techStacks: master.techStacks
	});

	const resumeJsonLd = $derived(jsonLdString(cvJsonLd(doc)));
	let downloadedAt = $state(new Date());
	const downloadedText = $derived(formatCvDownloadTimestamp(lang.value, downloadedAt));
	const footerDownloadedLabel = $derived(`${content.ui.cvDownloadedAt}: ${downloadedText}`);

	function syncPrintPageStyle(footerLabel: string) {
		if (!browser) return;
		const styleId = 'cv-print-page-rules';
		let styleElement = document.getElementById(styleId);
		if (!styleElement) {
			styleElement = document.createElement('style');
			styleElement.id = styleId;
			document.head.appendChild(styleElement);
		}
		styleElement.textContent = buildCvPrintPageCss(footerLabel);
	}

	$effect(() => {
		syncPrintPageStyle(footerDownloadedLabel);
		return () => {
			document.getElementById('cv-print-page-rules')?.remove();
		};
	});

	async function handleDownloadPdf() {
		downloadedAt = new Date();
		await tick();
		syncPrintPageStyle(
			`${content.ui.cvDownloadedAt}: ${formatCvDownloadTimestamp(lang.value, downloadedAt)}`
		);
		window.print();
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
		<header class="cv-chrome flex flex-wrap items-end justify-between gap-6">
			<div>
				<span class="eyebrow">{content.ui.cvEyebrow}</span>
				<h1 class="section-title">
					{content.site.name} — <em>CV</em>
				</h1>
				<p class="cv-hint mt-4 max-w-xl text-ink-mute lg:max-w-2xl">{content.ui.cvPdfHint}</p>
				<p class="cv-ats-badge mt-2 font-mono text-micro tracking-hairline text-ink-faint">
					{content.ui.cvAtsBadge}
				</p>
			</div>
			<div class="cv-toolbar flex flex-wrap items-center gap-3">
				<Button href="/" variant="ghost">{content.ui.cvBackToSite}</Button>
				<Button onclick={handleDownloadPdf} icon="download">{content.ui.cvPrint}</Button>
			</div>
		</header>

		<!-- ============ PAPER — satu kolom, font standar, ATS-safe, optimasi pindai 3 detik ============ -->
		<article class="cv-paper" aria-label="CV">
			<header class="cv-header">
				<div class="cv-name">{content.site.name}</div>
				<div class="cv-title">{roleHeadline}</div>
				<div class="cv-contact">
					{#each contactItems as item, itemIndex (item.label)}
						{#if itemIndex > 0}<span aria-hidden="true"> · </span>{/if}
						{#if item.href}
							<a
								href={item.href}
								target={item.href.startsWith('http') ? '_blank' : undefined}
								rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
								>{item.label}</a
							>
						{:else}
							<span>{item.label}</span>
						{/if}
					{/each}
				</div>
			</header>

			<section class="cv-section">
				<h2 class="cv-h2">{content.ui.cvSectionSummary}</h2>
				<p class="cv-summary">{doc.summary}</p>
				{#if highlights.length > 0}
					<p class="cv-highlights">
						<strong>{content.ui.cvHighlightsLabel}</strong>
						{highlights.join(' · ')}
					</p>
				{/if}
			</section>

			<section class="cv-section">
				<h2 class="cv-h2">{content.ui.cvSectionSkills}</h2>
				<ul class="cv-skill-list">
					{#each skills as group (group.key)}
						<li class="cv-skill-row">
							<strong>{content.ui[skillGroupLabelKey(group.key)]}:</strong>
							{group.names.join(', ')}
						</li>
					{/each}
				</ul>
			</section>

			{#if cvProjects.length > 0}
				<section class="cv-section">
					<h2 class="cv-h2">
						{content.ui.cvSectionProjects}
						<span class="cv-period">{cvPeriod(cvProjects)}</span>
					</h2>
					{#each cvProjects as project (project.slug)}
						<div class="cv-project">
							<div class="cv-project-head">
								<strong class="cv-project-title">{project.title}</strong>
								<span class="cv-project-meta"
									>— {projectCategoryName(project.category)} · {project.year}</span
								>
							</div>
							<ul class="cv-bullets">
								<li>{splitParagraphs(project.summary)[0] ?? project.summary}</li>
								{#if project.kpis.length > 0}
									<li>
										<strong>{content.ui.cvKeyResults}</strong>
										{#each project.kpis as kpi, kpiIndex (kpi.label)}
											{#if kpiIndex > 0}<span aria-hidden="true"> · </span>{/if}
											<strong>{kpi.value}</strong>
											{kpi.label}
										{/each}
									</li>
								{/if}
								{#if project.solution[0]}
									<li>
										<strong>{content.ui.cvImpact}</strong>
										{project.solution[0]}
									</li>
								{/if}
								{#if project.stack.length > 0}
									<li class="cv-tech-item">
										<strong>{content.ui.cvTech}</strong>
										{cvTechNames(project.stack, master.techStacks).join(', ')}
									</li>
								{/if}
							</ul>
						</div>
					{/each}
				</section>
			{/if}

			{#if content.services.length > 0}
				<section class="cv-section">
					<h2 class="cv-h2">{content.ui.cvSectionServices}</h2>
					<ul class="cv-bullets">
						{#each content.services as service (service.slug)}
							<li>
								<strong>{service.title}:</strong>
								{service.tagline}
							</li>
						{/each}
					</ul>
				</section>
			{/if}

			<section class="cv-section cv-languages-section">
				<h2 class="cv-h2">{content.ui.cvSectionLanguages}</h2>
				<p class="cv-languages">{content.ui.cvLanguagesLine}</p>
			</section>

			<footer class="cv-footer">
				<span class="cv-footer-downloaded">
					{content.ui.cvDownloadedAt}: {downloadedText}
				</span>
				<span class="cv-footer-page" aria-hidden="true">
					{content.ui.cvPagePreviewLabel}
				</span>
			</footer>
		</article>
	</div>
</section>

<style>
	/* ============================================================
	   PAPER — hasil cetak & preview identik: satu kolom linear,
	   font standar (Arial), tanpa tabel/gambar/flexbox → aman 100%
	   untuk parser ATS dan teroptimasi untuk pindai HR 3 detik.
	   ============================================================ */
	.cv-paper {
		margin: 32px auto 0;
		max-width: 794px; /* ≈ A4 @ 96dpi */
		background: #ffffff;
		color: #000000;
		padding: 24px 20px;
		border: 1px solid var(--border);
		box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5);
		font-family: Arial, Helvetica, sans-serif;
		font-size: 10pt;
		line-height: 1.38;
	}

	@media (min-width: 640px) {
		.cv-paper {
			margin-top: 40px;
			padding: 36px 44px;
		}
	}

	.cv-paper,
	.cv-paper * {
		font-family: Arial, Helvetica, sans-serif;
		color: #000000;
	}

	.cv-paper strong {
		font-weight: 700;
	}

	/* header — top-third visual anchor (nama, role, pengalaman, kontak) */
	.cv-header {
		border-bottom: 1.5px solid #000000;
		padding-bottom: 10px;
		margin-bottom: 14px;
		break-inside: avoid;
	}
	.cv-name {
		font-size: 21pt;
		font-weight: 700;
		line-height: 1.1;
		letter-spacing: -0.01em;
	}
	.cv-title {
		margin-top: 4px;
		font-size: 11.5pt;
		font-weight: 700;
		line-height: 1.25;
	}
	.cv-contact {
		margin-top: 5px;
		font-size: 9.5pt;
		line-height: 1.35;
		color: #111111;
	}
	.cv-contact a {
		color: #000000;
		text-decoration: none;
	}
	.cv-contact a:hover {
		text-decoration: underline;
	}

	/* seksi */
	.cv-section {
		margin-top: 13px;
	}
	.cv-h2 {
		font-size: 10pt;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		border-bottom: 1px solid #000000;
		padding-bottom: 2px;
		margin-bottom: 6px;
		break-after: avoid;
		page-break-after: avoid;
	}
	.cv-period {
		font-weight: 400;
		letter-spacing: 0.04em;
		text-transform: none;
	}
	.cv-summary {
		margin: 0;
	}
	.cv-highlights {
		margin-top: 5px;
	}

	/* skills — daftar vertikal rapi tanpa grid/tabel */
	.cv-skill-list {
		list-style: none;
		margin: 0;
		padding: 0;
		break-inside: avoid;
	}
	.cv-skill-row {
		margin-bottom: 3px;
	}

	/* proyek & bullets — F-pattern left-margin anchors */
	.cv-project {
		margin-bottom: 10px;
		break-inside: avoid;
	}
	.cv-project-head {
		line-height: 1.3;
	}
	.cv-project-title {
		font-size: 10.5pt;
		font-weight: 700;
	}
	.cv-project-meta {
		font-size: 9.5pt;
		font-weight: 400;
		color: #222222;
	}
	.cv-bullets {
		list-style: disc;
		margin: 3px 0 0 18px;
		padding: 0;
	}
	.cv-bullets li {
		margin-bottom: 2.5px;
	}

	/* bahasa + footer */
	.cv-languages-section {
		break-inside: avoid;
	}
	.cv-languages {
		margin: 0;
	}
	.cv-footer {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px;
		margin-top: 14px;
		padding-top: 6px;
		border-top: 1px solid #999999;
		font-size: 8.5pt;
		color: #333333;
	}

	/* ============================================================
	   PRINT — A4, putih bersih, margin aman >= 0.5in; chrome situs
	   dan toolbar disembunyikan sepenuhnya, nomor halaman di kanan
	   bawah lewat CSS Paged Media (@bottom-right).
	   ============================================================ */
	@page {
		size: A4;
		margin: 13mm 15mm 16mm 15mm;

		@top-left {
			content: '';
		}
		@top-center {
			content: '';
		}
		@top-right {
			content: '';
		}
		@bottom-right {
			content: counter(page) ' / ' counter(pages);
			font-family: Arial, Helvetica, sans-serif;
			font-size: 8.5pt;
			color: #444444;
		}
	}

	@media print {
		:global(body) {
			background: #ffffff !important;
		}
		:global(header.fixed),
		:global(footer:not(.cv-footer)),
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
		.cv-chrome,
		.cv-hint,
		.cv-ats-badge,
		.cv-toolbar,
		.cv-footer,
		.cv-footer-page {
			display: none !important;
		}
		.cv-paper {
			margin: 0;
			padding: 0;
			border: none;
			box-shadow: none;
			max-width: none;
		}
	}
</style>

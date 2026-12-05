import { siteShared, yearsSinceStart } from './site-shared';
import { projects } from './projects';
import type { SiteConfig } from './types';

/** Konfigurasi situs EN — identitas & socials dari siteShared (satu sumber). */
export const site: SiteConfig = {
	...siteShared,
	tagline: 'Problem-solving web development',
	description:
		'Problem-solving web development, remote-first and worldwide. Custom web applications built around your business problem, ending with measurable results.',
	keywords:
		'problem-solving web developer, remote web developer, hire fullstack developer, custom web application development, web developer portfolio, next.js developer for hire, react developer for hire, web performance optimization, core web vitals, frontend engineer, e-commerce web development, web solutions',
	formspreeId: '', // isi dengan ID Formspree (contoh "xyzabcde") untuk integrasi nyata; kosong = fallback mailto
	nav: [
		{ id: 'about', label: 'About' },
		{ id: 'services', label: 'Services' },
		{ id: 'work', label: 'Work' },
		{ id: 'blog', label: 'Blog' },
		{ id: 'contact', label: 'Contact' }
	],
	stats: [
		{ value: yearsSinceStart(), label: 'Years shipping' },
		{ value: String(projects.length), label: 'Projects delivered' },
		{ value: '98', label: 'Lighthouse score' }
	]
};

/** Serialize to JSON with `</script>`-safe escaping (safe for {@html} injection). */
export const jsonLdString = (data: object): string => JSON.stringify(data).replace(/</g, '\\u003c');

/**
 * Convert display dates ("Mar 2026", "2025") to ISO-8601 ("2026-03-01").
 * Returns an empty string when the value can't be parsed — callers can then
 * omit the field entirely instead of emitting invalid structured data.
 */
export function toIsoDate(display: string): string {
	const months: Record<string, string> = {
		jan: '01',
		feb: '02',
		mar: '03',
		apr: '04',
		may: '05',
		jun: '06',
		jul: '07',
		aug: '08',
		sep: '09',
		oct: '10',
		nov: '11',
		dec: '12'
	};
	const monthYear = display.trim().match(/^([A-Za-z]{3})\s+(\d{4})$/);
	if (monthYear) {
		const month = months[monthYear[1].toLowerCase()];
		return month ? `${monthYear[2]}-${month}-01` : '';
	}
	const year = display.trim().match(/^(\d{4})$/);
	return year ? `${year[1]}-01-01` : '';
}

export const personJsonLd = (cfg: SiteConfig) => {
	const [locality, ...countryParts] = cfg.location.split(',').map((part) => part.trim());
	return jsonLdString({
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: cfg.handle,
		jobTitle: 'Fullstack Web Developer',
		description: cfg.description,
		url: cfg.domain,
		image: `${cfg.domain}/og-image.jpg`,
		email: `mailto:${cfg.email}`,
		address: {
			'@type': 'PostalAddress',
			addressLocality: locality || cfg.location,
			addressCountry: countryParts.join(', ') || 'ID'
		},
		sameAs: [
			cfg.socials.find((socialItem) => socialItem.icon === 'github')?.href ?? '',
			cfg.socials.find((socialItem) => socialItem.icon === 'linkedin')?.href ?? ''
		].filter(Boolean),
		knowsAbout: [
			'Problem Solving',
			'React',
			'Next.js',
			'TypeScript',
			'Node.js',
			'PostgreSQL',
			'Tailwind CSS',
			'Web Performance',
			'System Architecture'
		]
	});
};

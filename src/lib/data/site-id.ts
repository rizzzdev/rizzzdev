import { siteShared, yearsSinceStart } from './site-shared';
import { projects as projectsId } from './projects-id';
import type { SiteConfig } from './types';

/** Konfigurasi situs ID — identitas & socials dari siteShared (satu sumber). */
export const site: SiteConfig = {
	...siteShared,
	tagline: 'Pengembangan web yang memecahkan masalah',
	description:
		'Pengembangan web yang fokus memecahkan masalah bisnis. Aplikasi web custom yang dimulai dari masalah Anda dan berakhir pada solusi terukur.',
	keywords:
		'jasa pembuatan website jakarta, web developer jakarta, jasa pembuatan aplikasi web, custom web application, fullstack developer indonesia, frontend engineer, optimasi performa website, web developer indonesia',
	formspreeId: '', // isi dengan ID Formspree (contoh "xyzabcde") untuk integrasi nyata; kosong = fallback mailto
	nav: [
		{ id: 'about', label: 'Tentang' },
		{ id: 'services', label: 'Layanan' },
		{ id: 'work', label: 'Karya' },
		{ id: 'blog', label: 'Blog' },
		{ id: 'contact', label: 'Kontak' }
	],
	stats: [
		{ value: yearsSinceStart(), label: 'Tahun berpengalaman' },
		{ value: String(projectsId.length), label: 'Proyek selesai' },
		{ value: '98', label: 'Skor Lighthouse' }
	]
};

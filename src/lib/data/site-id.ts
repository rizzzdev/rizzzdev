import { siteShared, yearsSinceStart } from './site-shared';
import type { SiteConfig } from './types';

/** Konfigurasi situs ID — identitas & socials dari siteShared (satu sumber). */
export const site: SiteConfig = {
	...siteShared,
	tagline: 'Pengembangan web yang memecahkan masalah',
	description:
		'Pengembangan web yang fokus memecahkan masalah bisnis. Aplikasi web custom yang dimulai dari masalah Anda dan berakhir pada solusi terukur.',
	keywords:
		'jasa pembuatan aplikasi web custom, web developer indonesia, fullstack developer semarang, tutor coding web mahasiswa, optimasi performa website, code rescue, frontend engineer, web developer remote',
	formspreeId: '', // isi dengan ID Formspree (contoh "xyzabcde") untuk integrasi nyata; kosong = fallback mailto
	nav: [
		{ id: 'about', label: 'Tentang' },
		{ id: 'services', label: 'Layanan' },
		{ id: 'projects', label: 'Proyek' },
		{ id: 'blog', label: 'Blog' },
		{ id: 'contact', label: 'Kontak' }
	],
	stats: [
		{ value: yearsSinceStart(), label: 'Tahun berpengalaman' },
		{ value: '0', label: 'Proyek selesai' },
		{ value: '98', label: 'Skor Lighthouse' }
	]
};

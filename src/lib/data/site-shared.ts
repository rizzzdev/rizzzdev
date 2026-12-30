import type { SiteIdentity } from './types';

/**
 * Identitas situs — SAMA untuk semua bahasa, di-set SATU KALI di sini.
 * (name, handle, domain, email, cv, location, socials)
 * Dipakai bersama oleh site.ts (EN) dan site-id.ts (ID) via spread.
 * Tech stack (marquee & grid About) diambil dari master data — satu sumber.
 */
/**
 * Tahun mulai aktif berkarya — dasar perhitungan statistik pengalaman
 * ("Years shipping" dihitung dari `tahun sekarang - tahun ini`).
 */
export const careerStartYear = 2024;

/**
 * Lama aktif berkarya dalam tahun (mis. `2026 - 2024 = 2` → "2+").
 * Satu-satunya sumber angka pengalaman — dipakai stats & copy About agar
 * selalu sinkron dan tidak perlu diubah manual tiap tahun.
 */
export const yearsSinceStart = (): string => `${new Date().getFullYear() - careerStartYear}+`;

export const siteShared: SiteIdentity = {
	name: 'rizzz.dev',
	handle: 'rizzzdev',
	domain: 'https://rizzz.dev',
	email: 'rizzzzzdev@gmail.com',
	// Tombol "Download CV" di nav mengarah ke halaman CV (print → PDF via browser).
	cv: '/cv',
	location: 'Semarang, Indonesia',
	socials: [
		{ label: 'GitHub', href: 'https://github.com/rizzzdev', icon: 'github' },
		{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/rizzzdev', icon: 'linkedin' },
		{ label: 'Instagram', href: 'https://www.instagram.com/rizzz.dev', icon: 'instagram' },
		{ label: 'TikTok', href: 'https://www.tiktok.com/@rizzz.dev', icon: 'tiktok' },
		{ label: 'Email', href: 'mailto:rizzzzzdev@gmail.com', icon: 'mail' }
	]
};

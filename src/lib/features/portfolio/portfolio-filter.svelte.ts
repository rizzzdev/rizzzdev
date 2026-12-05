import { content, master } from '$lib/features/cms';
import type { Project } from '$lib/data';

/**
 * Kunci filter — 'all' (semua proyek) atau slug kategori proyek dari master
 * data. Kategori bersifat dinamis (CRUD admin), jadi tipe tidak dibatasi.
 */
export type FilterKey = 'all' | string;

/**
 * Opsi filter Work — diturunkan dari master `projectCategories` (satu sumber
 * kebenaran, DRY): kategori baru yang ditambah admin langsung muncul, dan
 * kategori yang dihapus otomatis hilang. Label 'All' tetap dari UI copy.
 */
export function getFilters(): { key: FilterKey; label: string }[] {
	return [
		{ key: 'all', label: content.ui.filterAll },
		...master.projectCategories.map((category) => ({
			key: category.slug,
			label: category.name
		}))
	];
}

/** Reactive filter state — mutate the `active` property only. */
export const portfolioFilter = $state<{ active: FilterKey }>({ active: 'all' });

export function setFilter(key: FilterKey) {
	portfolioFilter.active = key;
}

/**
 * Proyek yang ditandai `selected` di admin (tab Selected). Satu sumber seleksi
 * bersama untuk seksi Selected Work di beranda DAN halaman CV (features/cv).
 * Fallback: bila tidak ada yang dipilih, semua proyek tampil (seksi publik
 * tidak pernah kosong — dijelaskan di hint admin & halaman CV).
 */
export function selectedProjects(projects: Project[]): Project[] {
	const selected = projects.filter((project) => project.selected === true);
	return selected.length > 0 ? selected : projects;
}

/** Pure helper: compute the visible projects for a given filter. */
export function visibleProjectsFor(key: FilterKey): Project[] {
	const pool = selectedProjects(content.projects);
	return key === 'all' ? pool : pool.filter((projectItem) => projectItem.category === key);
}

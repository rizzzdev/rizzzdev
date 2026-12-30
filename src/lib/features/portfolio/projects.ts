import type { Project } from '$lib/data';

export interface ProjectFilterOptions {
	category: string;
	query: string;
	page: number;
	pageSize: number;
}

export interface PaginatedProjectsResult {
	items: Project[];
	totalItems: number;
	totalPages: number;
	currentPage: number;
}

/**
 * Proyek yang ditandai `selected` di admin. Satu sumber seleksi bersama untuk
 * seksi Selected Work di beranda dan halaman CV (tanpa fallback ke non-selected).
 */
export function selectedProjects(projects: Project[]): Project[] {
	return projects.filter((project) => project.selected === true);
}

/**
 * Filter seluruh proyek berdasarkan kategori dan query pencarian (judul, summary,
 * kategori, atau tech stack), lalu paginasi hasil secara deterministik untuk `/projects`.
 */
export function filterAndPaginateProjects(
	projectsList: Project[],
	options: ProjectFilterOptions
): PaginatedProjectsResult {
	const normalizedQuery = options.query.trim().toLowerCase();
	const activeCategory = options.category.trim();

	const filtered = projectsList.filter((projectItem) => {
		const matchesCategory =
			!activeCategory || activeCategory === 'all' || projectItem.category === activeCategory;
		if (!matchesCategory) {
			return false;
		}
		if (!normalizedQuery) {
			return true;
		}
		return (
			projectItem.title.toLowerCase().includes(normalizedQuery) ||
			projectItem.summary.toLowerCase().includes(normalizedQuery) ||
			projectItem.category.toLowerCase().includes(normalizedQuery) ||
			projectItem.stack.some((stackItem) => stackItem.toLowerCase().includes(normalizedQuery))
		);
	});

	const safePageSize = Math.max(1, options.pageSize);
	const totalItems = filtered.length;
	const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
	const currentPage = Math.min(Math.max(1, options.page), totalPages);
	const startIndex = (currentPage - 1) * safePageSize;

	return {
		items: filtered.slice(startIndex, startIndex + safePageSize),
		totalItems,
		totalPages,
		currentPage
	};
}

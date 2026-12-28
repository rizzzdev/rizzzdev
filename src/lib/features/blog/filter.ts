import type { MasterItem, Post } from '$lib/data';

export interface BlogFilterOptions {
	category: string;
	query: string;
	page: number;
	pageSize: number;
}

export interface PaginatedPostsResult {
	items: Post[];
	totalItems: number;
	totalPages: number;
	currentPage: number;
}

/**
 * Bangun daftar tombol filter kategori untuk halaman `/blog`.
 */
export function getBlogCategoryFilters(
	allLabel: string,
	categories: MasterItem[]
): { key: string; label: string }[] {
	return [
		{ key: 'all', label: allLabel },
		...categories.map((categoryItem) => ({
			key: categoryItem.slug,
			label: categoryItem.name
		}))
	];
}

/**
 * Filter artikel berdasarkan kategori, query pencarian (judul/excerpt/kategori),
 * lalu paginasi hasil secara deterministik.
 */
export function filterAndPaginatePosts(
	postsList: Post[],
	options: BlogFilterOptions
): PaginatedPostsResult {
	const normalizedQuery = options.query.trim().toLowerCase();
	const activeCategory = options.category.trim();

	const filtered = postsList.filter((postItem) => {
		const matchesCategory =
			!activeCategory || activeCategory === 'all' || postItem.category === activeCategory;
		if (!matchesCategory) {
			return false;
		}
		if (!normalizedQuery) {
			return true;
		}
		return (
			postItem.title.toLowerCase().includes(normalizedQuery) ||
			postItem.excerpt.toLowerCase().includes(normalizedQuery) ||
			postItem.category.toLowerCase().includes(normalizedQuery)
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

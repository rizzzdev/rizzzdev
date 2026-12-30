import type { Post } from '$lib/data';

export interface BreadcrumbParams {
	domain: string;
	indexLabel: string;
	indexPath: string;
	detailTitle: string;
	detailPath: string;
}

export interface AdjacentPostsResult {
	previousPost: Post | null;
	nextPost: Post | null;
}

/**
 * Bangun struktur Schema.org BreadcrumbList yang valid:
 * Home -> Index (/blog, /projects, /services) -> Detail Halaman.
 */
export function buildBreadcrumbSchema(params: BreadcrumbParams) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{ '@type': 'ListItem', position: 1, name: 'Home', item: params.domain },
			{
				'@type': 'ListItem',
				position: 2,
				name: params.indexLabel,
				item: `${params.domain}${params.indexPath}`
			},
			{
				'@type': 'ListItem',
				position: 3,
				name: params.detailTitle,
				item: `${params.domain}${params.detailPath}`
			}
		]
	};
}

/**
 * Cari artikel sebelum & sesudah artikel aktif untuk navigasi berantai di akhir bacaan.
 */
export function findAdjacentPosts(postsList: Post[], currentSlug: string): AdjacentPostsResult {
	const currentIndex = postsList.findIndex((postItem) => postItem.slug === currentSlug);
	if (currentIndex === -1) {
		return { previousPost: null, nextPost: null };
	}

	return {
		previousPost: currentIndex > 0 ? postsList[currentIndex - 1] : null,
		nextPost: currentIndex < postsList.length - 1 ? postsList[currentIndex + 1] : null
	};
}

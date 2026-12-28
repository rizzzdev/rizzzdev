import { site, posts as fallbackPosts } from '$lib/data';
import { postService } from '$lib/container';
import { toFrontendPost } from '$lib/modules/shared';
import { buildRssFeedXml } from '$lib/features/blog';

// RSS feed DINAMIS per-request dari database (fallback ke data bundle bila DB unavailable).
export const prerender = false;

export async function GET(): Promise<Response> {
	let feedPosts = fallbackPosts;
	try {
		const activePosts = await postService.listPublishedPosts('EN');
		if (activePosts.length > 0) {
			feedPosts = activePosts.map(toFrontendPost);
		}
	} catch (errorInstance: unknown) {
		console.error('RSS feed fallback to static bundle due to error:', errorInstance);
	}

	const body = buildRssFeedXml(feedPosts, site);
	return new Response(body, {
		headers: {
			'content-type': 'application/xml; charset=utf-8',
			'cache-control': 's-maxage=3600, stale-while-revalidate=86400'
		}
	});
}

import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { content } from '$lib/features/cms';

export const load: PageLoad = async ({ params, parent }) => {
	await parent();
	const post = content.posts.find((postItem) => postItem.slug === params.slug);
	if (!post) error(404, 'Article not found');
	return { post };
};

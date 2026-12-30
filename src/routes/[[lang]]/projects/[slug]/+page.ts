import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { content } from '$lib/features/cms';

export const load: PageLoad = async ({ params, parent }) => {
	await parent();
	const project = content.projects.find((projectItem) => projectItem.slug === params.slug);
	if (!project) error(404, 'Case study not found');
	return { project };
};

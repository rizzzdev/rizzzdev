import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { content } from '$lib/features/cms';

export const load: PageLoad = async ({ params, parent }) => {
	await parent();
	const service = content.services.find((serviceItem) => serviceItem.slug === params.slug);
	if (!service) error(404, 'Service not found');
	return { service };
};

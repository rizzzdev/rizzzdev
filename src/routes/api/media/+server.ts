import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { mediaService } from '$lib/container';
import { mediaUsageFilterSchema, type MediaUsageFilter } from '$lib/modules/media';

export const GET: RequestHandler = async ({ url, locals }) => {
	if (!locals.adminSession) {
		return json({ success: false, message: 'Unauthorized' }, { status: 401 });
	}

	const rawUsage = url.searchParams.get('usage')?.toUpperCase();
	const parsedUsage = rawUsage ? mediaUsageFilterSchema.safeParse(rawUsage) : null;
	const usageFilter: MediaUsageFilter = parsedUsage?.success ? parsedUsage.data : 'ALL';
	const searchQuery = url.searchParams.get('q') ?? undefined;

	const assets = await mediaService.listActiveMediaWithUsage({
		search: searchQuery,
		usage: usageFilter
	});

	return json({
		success: true,
		items: assets
	});
};

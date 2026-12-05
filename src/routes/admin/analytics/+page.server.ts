import type { PageServerLoad } from './$types';
import { visitService } from '$lib/container';

export const load: PageServerLoad = async () => {
	const analyticsSummary = await visitService.getAnalyticsSummary();
	const recentVisits = await visitService.getRecentVisits(50);

	return {
		analyticsSummary,
		recentVisits
	};
};

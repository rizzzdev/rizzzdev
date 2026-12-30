import { json, type RequestHandler } from '@sveltejs/kit';
import { postCategoryService, projectCategoryService, techStackService } from '$lib/container';
import { postCategories, projectCategories, techStacks } from '$lib/data';
import { toMasterItem } from '$lib/modules/shared';

export const GET: RequestHandler = async () => {
	try {
		const [activeTechStacks, activeProjectCategories, activePostCategories] = await Promise.all([
			techStackService.listActive(),
			projectCategoryService.listActive(),
			postCategoryService.listActive()
		]);

		return json(
			{
				source: 'database',
				techStacks: activeTechStacks.map(toMasterItem),
				projectCategories: activeProjectCategories.map(toMasterItem),
				postCategories: activePostCategories.map(toMasterItem)
			},
			{
				headers: {
					'Cache-Control': 'public, max-age=300'
				}
			}
		);
	} catch (masterDataError: unknown) {
		console.warn('Falling back to static master data:', masterDataError);
		return json(
			{
				source: 'fallback',
				techStacks,
				projectCategories,
				postCategories
			},
			{
				headers: {
					'Cache-Control': 'public, max-age=60'
				}
			}
		);
	}
};

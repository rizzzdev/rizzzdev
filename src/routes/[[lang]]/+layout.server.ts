import type { LayoutServerLoad } from './$types';
import {
	projectService,
	serviceService,
	postService,
	techStackService,
	projectCategoryService,
	postCategoryService
} from '$lib/container';
import type { Lang as DatabaseLang } from '$lib/db';
import {
	toFrontendProject,
	toFrontendService,
	toFrontendPost,
	toMasterItem
} from '$lib/modules/shared';

export const load: LayoutServerLoad = async ({ params }) => {
	const targetLanguage: DatabaseLang = params.lang === 'id' ? 'ID' : 'EN';

	try {
		const [
			activeServices,
			activeProjects,
			activePosts,
			activeTechStacks,
			activePostCategories,
			activeProjectCategories
		] = await Promise.all([
			serviceService.listActiveServices(targetLanguage),
			projectService.listActiveProjects(targetLanguage),
			postService.listPublishedPosts(targetLanguage),
			techStackService.listActive(),
			postCategoryService.listActive(),
			projectCategoryService.listActive()
		]);

		return {
			collections: {
				services: activeServices.map(toFrontendService),
				projects: activeProjects.map(toFrontendProject),
				posts: activePosts.map(toFrontendPost)
			},
			masterData: {
				techStacks: activeTechStacks.map(toMasterItem),
				postCategories: activePostCategories.map(toMasterItem),
				projectCategories: activeProjectCategories.map(toMasterItem)
			}
		};
	} catch (errorInstance: unknown) {
		console.error('Failed to load database content in layout server:', errorInstance);
		return {
			collections: null,
			masterData: null
		};
	}
};

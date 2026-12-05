import type { PageServerLoad } from './$types';
import {
	contactInquiryService,
	visitService,
	auditLogService,
	serviceService,
	projectService,
	postService,
	techStackService,
	projectCategoryService
} from '$lib/container';

export const load: PageServerLoad = async () => {
	const unreadInquiriesCount = await contactInquiryService.getUnreadCount();
	const analyticsSummary = await visitService.getAnalyticsSummary();
	const recentAuditLogs = await auditLogService.getRecentLogs(6);
	const allInquiries = await contactInquiryService.listInquiries();
	const recentInquiries = allInquiries.slice(0, 5);

	const activeServices = await serviceService.listActiveServices();
	const activeProjects = await projectService.listActiveProjects();
	const activePosts = await postService.listActivePosts();
	const activeTechStacks = await techStackService.listActive();
	const activeCategories = await projectCategoryService.listActive();

	const selectedProjectsCount = activeProjects.filter(
		(projectRecord) => projectRecord.selected === true
	).length;

	const servicesEnCount = activeServices.filter(
		(serviceRecord) => serviceRecord.lang === 'EN'
	).length;
	const servicesIdCount = activeServices.filter(
		(serviceRecord) => serviceRecord.lang === 'ID'
	).length;

	const projectsEnCount = activeProjects.filter(
		(projectRecord) => projectRecord.lang === 'EN'
	).length;
	const projectsIdCount = activeProjects.filter(
		(projectRecord) => projectRecord.lang === 'ID'
	).length;

	const postsEnCount = activePosts.filter(
		(postRecord) => postRecord.lang === 'EN'
	).length;
	const postsIdCount = activePosts.filter(
		(postRecord) => postRecord.lang === 'ID'
	).length;

	return {
		statistics: {
			unreadInquiriesCount,
			totalInquiries: allInquiries.length,
			totalVisits: analyticsSummary.totalVisits,
			searchVisits: analyticsSummary.searchVisits,
			directVisits: analyticsSummary.directVisits,
			referralVisits: analyticsSummary.referralVisits,
			totalServices: activeServices.length,
			servicesEnCount,
			servicesIdCount,
			totalProjects: activeProjects.length,
			projectsEnCount,
			projectsIdCount,
			selectedProjectsCount,
			totalPosts: activePosts.length,
			postsEnCount,
			postsIdCount,
			totalTechStacks: activeTechStacks.length,
			totalCategories: activeCategories.length
		},
		recentProjects: activeProjects.slice(0, 4),
		recentPosts: activePosts.slice(0, 4),
		recentInquiries,
		recentAuditLogs
	};
};

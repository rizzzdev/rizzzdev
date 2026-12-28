import type { ProjectRecord } from '$lib/modules/projects';
import type { ServiceRecord } from '$lib/modules/services';
import type { PostRecord } from '$lib/modules/posts';
import type { TechStackRecord } from '$lib/modules/tech-stack';
import type { ProjectCategoryRecord } from '$lib/modules/project-category';
import type { PostCategoryRecord } from '$lib/modules/post-category';
import type { Project, Service, Post, MasterItem } from '$lib/data';

export function toFrontendProject(projectRecord: ProjectRecord): Project {
	return {
		slug: projectRecord.slug,
		category: projectRecord.category,
		year: projectRecord.year,
		title: projectRecord.title,
		summary: projectRecord.summary,
		problem: projectRecord.problem,
		solution: projectRecord.solution,
		kpis: projectRecord.kpis,
		features: projectRecord.features,
		stack: projectRecord.stack,
		links: {
			demo: projectRecord.demoUrl,
			github: projectRecord.githubUrl
		},
		related: projectRecord.related,
		thumbnail: projectRecord.thumbnailUrl || undefined,
		gallery: projectRecord.gallery.length > 0 ? projectRecord.gallery : undefined,
		selected: projectRecord.selected
	};
}

export function toFrontendService(serviceRecord: ServiceRecord): Service {
	return {
		slug: serviceRecord.slug,
		num: serviceRecord.num,
		title: serviceRecord.title,
		tagline: serviceRecord.tagline,
		blurb: serviceRecord.blurb,
		tags: serviceRecord.tags,
		intro: serviceRecord.intro,
		features: serviceRecord.features,
		deliverables: serviceRecord.deliverables,
		stack: serviceRecord.stack,
		outcomes: serviceRecord.outcomes,
		related: serviceRecord.related,
		thumbnail: serviceRecord.thumbnailUrl || undefined,
		gallery: serviceRecord.gallery.length > 0 ? serviceRecord.gallery : undefined
	};
}

export function toFrontendPost(postRecord: PostRecord): Post {
	return {
		slug: postRecord.slug,
		status: postRecord.status,
		category: postRecord.category,
		date: postRecord.date,
		title: postRecord.title,
		excerpt: postRecord.excerpt,
		body: postRecord.body,
		related: postRecord.related,
		faq: postRecord.faq.length > 0 ? postRecord.faq : undefined,
		thumbnail: postRecord.thumbnailUrl || undefined
	};
}

export function toMasterItem(
	masterRecord: TechStackRecord | ProjectCategoryRecord | PostCategoryRecord
): MasterItem {
	return {
		slug: masterRecord.slug,
		name: masterRecord.name,
		role: 'role' in masterRecord ? masterRecord.role : undefined
	};
}

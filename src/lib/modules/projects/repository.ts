import type { Lang } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { ProjectPort } from './port';
import type { ProjectRecord } from './types';
import type { CreateProjectInput, UpdateProjectInput } from './dto';

export class ProjectRepository {
	constructor(private readonly projectAdapter: ProjectPort) {}

	listActive(targetLanguage?: Lang, categorySlug?: string): Promise<ProjectRecord[]> {
		return this.projectAdapter.listActive(targetLanguage, categorySlug);
	}

	listSelected(targetLanguage?: Lang): Promise<ProjectRecord[]> {
		return this.projectAdapter.listSelected(targetLanguage);
	}

	findById(projectId: string): Promise<ProjectRecord | null> {
		return this.projectAdapter.findById(projectId);
	}

	findBySlug(slug: string, targetLanguage: Lang): Promise<ProjectRecord | null> {
		return this.projectAdapter.findBySlug(slug, targetLanguage);
	}

	create(input: CreateProjectInput, actorId: string): Promise<ProjectRecord> {
		return this.projectAdapter.create(input, actorId);
	}

	update(projectId: string, input: UpdateProjectInput, actorId: string): Promise<ProjectRecord> {
		return this.projectAdapter.update(projectId, input, actorId);
	}

	toggleSelected(projectId: string, actorId: string): Promise<ProjectRecord> {
		return this.projectAdapter.toggleSelected(projectId, actorId);
	}

	softDelete(projectId: string, actorId: string): Promise<void> {
		return this.projectAdapter.softDelete(projectId, actorId);
	}

	softDeleteMany(projectIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.projectAdapter.softDeleteMany(projectIds, actorId);
	}
}

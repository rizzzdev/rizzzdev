import type { BulkDeleteResult } from '$lib/modules/shared';
import type { ProjectCategoryPort } from './port';
import type { ProjectCategoryRecord } from './types';
import type { CreateProjectCategoryInput, UpdateProjectCategoryInput } from './dto';

export class ProjectCategoryRepository {
	constructor(private readonly projectCategoryAdapter: ProjectCategoryPort) {}

	listActive(): Promise<ProjectCategoryRecord[]> {
		return this.projectCategoryAdapter.listActive();
	}

	findById(projectCategoryId: string): Promise<ProjectCategoryRecord | null> {
		return this.projectCategoryAdapter.findById(projectCategoryId);
	}

	create(input: CreateProjectCategoryInput, actorId: string): Promise<ProjectCategoryRecord> {
		return this.projectCategoryAdapter.create(input, actorId);
	}

	update(
		projectCategoryId: string,
		input: UpdateProjectCategoryInput,
		actorId: string
	): Promise<ProjectCategoryRecord> {
		return this.projectCategoryAdapter.update(projectCategoryId, input, actorId);
	}

	softDelete(projectCategoryId: string, actorId: string): Promise<void> {
		return this.projectCategoryAdapter.softDelete(projectCategoryId, actorId);
	}

	softDeleteMany(projectCategoryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.projectCategoryAdapter.softDeleteMany(projectCategoryIds, actorId);
	}
}

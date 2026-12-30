import type { BulkDeleteResult } from '$lib/modules/shared';
import type { ProjectCategoryRepository } from './repository';
import type { CreateProjectCategoryInput, UpdateProjectCategoryInput } from './dto';
import type { ProjectCategoryRecord } from './types';

export class ProjectCategoryService {
	constructor(private readonly projectCategoryRepository: ProjectCategoryRepository) {}

	listActiveProjectCategories(): Promise<ProjectCategoryRecord[]> {
		return this.projectCategoryRepository.listActive();
	}

	listActive(): Promise<ProjectCategoryRecord[]> {
		return this.projectCategoryRepository.listActive();
	}

	createProjectCategory(
		input: CreateProjectCategoryInput,
		actorId: string
	): Promise<ProjectCategoryRecord> {
		return this.projectCategoryRepository.create(input, actorId);
	}

	createCategory(
		input: CreateProjectCategoryInput,
		actorId: string
	): Promise<ProjectCategoryRecord> {
		return this.projectCategoryRepository.create(input, actorId);
	}

	updateProjectCategory(
		projectCategoryId: string,
		input: UpdateProjectCategoryInput,
		actorId: string
	): Promise<ProjectCategoryRecord> {
		return this.projectCategoryRepository.update(projectCategoryId, input, actorId);
	}

	softDeleteProjectCategory(projectCategoryId: string, actorId: string): Promise<void> {
		return this.projectCategoryRepository.softDelete(projectCategoryId, actorId);
	}

	deleteCategory(projectCategoryId: string, actorId: string): Promise<void> {
		return this.projectCategoryRepository.softDelete(projectCategoryId, actorId);
	}

	deleteCategoriesBulk(projectCategoryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.projectCategoryRepository.softDeleteMany(projectCategoryIds, actorId);
	}
}

import type { ProjectCategoryRecord } from './types';
import type { CreateProjectCategoryInput, UpdateProjectCategoryInput } from './dto';

export interface ProjectCategoryPort {
	listActive(): Promise<ProjectCategoryRecord[]>;
	findById(projectCategoryId: string): Promise<ProjectCategoryRecord | null>;
	create(input: CreateProjectCategoryInput, actorId: string): Promise<ProjectCategoryRecord>;
	update(
		projectCategoryId: string,
		input: UpdateProjectCategoryInput,
		actorId: string
	): Promise<ProjectCategoryRecord>;
	softDelete(projectCategoryId: string, actorId: string): Promise<void>;
}

import type { Lang } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { ProjectRecord } from './types';
import type { CreateProjectInput, UpdateProjectInput } from './dto';

export interface ProjectPort {
	listActive(targetLanguage?: Lang, categorySlug?: string): Promise<ProjectRecord[]>;
	listSelected(targetLanguage?: Lang): Promise<ProjectRecord[]>;
	findById(projectId: string): Promise<ProjectRecord | null>;
	findBySlug(slug: string, targetLanguage: Lang): Promise<ProjectRecord | null>;
	create(input: CreateProjectInput, actorId: string): Promise<ProjectRecord>;
	update(projectId: string, input: UpdateProjectInput, actorId: string): Promise<ProjectRecord>;
	toggleSelected(projectId: string, actorId: string): Promise<ProjectRecord>;
	softDelete(projectId: string, actorId: string): Promise<void>;
	softDeleteMany(projectIds: string[], actorId: string): Promise<BulkDeleteResult>;
}

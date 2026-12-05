import type { SoftDeletableFields } from '../shared';

export interface ProjectCategoryRecord extends SoftDeletableFields {
	id: string;
	slug: string;
	name: string;
	sortOrder: number;
}

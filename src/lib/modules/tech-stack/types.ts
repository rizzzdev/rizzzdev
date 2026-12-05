import type { SoftDeletableFields } from '../shared';

export interface TechStackRecord extends SoftDeletableFields {
	id: string;
	slug: string;
	name: string;
	role: string;
	sortOrder: number;
}

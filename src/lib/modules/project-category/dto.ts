export interface CreateProjectCategoryInput {
	slug: string;
	name: string;
	sortOrder?: number;
}

export type UpdateProjectCategoryInput = Partial<CreateProjectCategoryInput>;

export interface CreatePostCategoryInput {
	slug: string;
	name: string;
	sortOrder?: number;
}

export type UpdatePostCategoryInput = Partial<CreatePostCategoryInput>;

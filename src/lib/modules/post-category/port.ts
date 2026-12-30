import type { BulkDeleteResult } from '$lib/modules/shared';
import type { PostCategoryRecord } from './types';
import type { CreatePostCategoryInput, UpdatePostCategoryInput } from './dto';

export interface PostCategoryPort {
	listActive(): Promise<PostCategoryRecord[]>;
	findById(postCategoryId: string): Promise<PostCategoryRecord | null>;
	create(input: CreatePostCategoryInput, actorId: string): Promise<PostCategoryRecord>;
	update(
		postCategoryId: string,
		input: UpdatePostCategoryInput,
		actorId: string
	): Promise<PostCategoryRecord>;
	softDelete(postCategoryId: string, actorId: string): Promise<void>;
	softDeleteMany(postCategoryIds: string[], actorId: string): Promise<BulkDeleteResult>;
}

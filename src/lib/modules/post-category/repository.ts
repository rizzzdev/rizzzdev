import type { BulkDeleteResult } from '$lib/modules/shared';
import type { PostCategoryPort } from './port';
import type { PostCategoryRecord } from './types';
import type { CreatePostCategoryInput, UpdatePostCategoryInput } from './dto';

export class PostCategoryRepository {
	constructor(private readonly postCategoryAdapter: PostCategoryPort) {}

	listActive(): Promise<PostCategoryRecord[]> {
		return this.postCategoryAdapter.listActive();
	}

	findById(postCategoryId: string): Promise<PostCategoryRecord | null> {
		return this.postCategoryAdapter.findById(postCategoryId);
	}

	create(input: CreatePostCategoryInput, actorId: string): Promise<PostCategoryRecord> {
		return this.postCategoryAdapter.create(input, actorId);
	}

	update(
		postCategoryId: string,
		input: UpdatePostCategoryInput,
		actorId: string
	): Promise<PostCategoryRecord> {
		return this.postCategoryAdapter.update(postCategoryId, input, actorId);
	}

	softDelete(postCategoryId: string, actorId: string): Promise<void> {
		return this.postCategoryAdapter.softDelete(postCategoryId, actorId);
	}

	softDeleteMany(postCategoryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.postCategoryAdapter.softDeleteMany(postCategoryIds, actorId);
	}
}

import type { BulkDeleteResult } from '$lib/modules/shared';
import type { PostCategoryRepository } from './repository';
import type { CreatePostCategoryInput, UpdatePostCategoryInput } from './dto';
import type { PostCategoryRecord } from './types';

export class PostCategoryService {
	constructor(private readonly postCategoryRepository: PostCategoryRepository) {}

	listActivePostCategories(): Promise<PostCategoryRecord[]> {
		return this.postCategoryRepository.listActive();
	}

	listActive(): Promise<PostCategoryRecord[]> {
		return this.postCategoryRepository.listActive();
	}

	createPostCategory(input: CreatePostCategoryInput, actorId: string): Promise<PostCategoryRecord> {
		return this.postCategoryRepository.create(input, actorId);
	}

	createCategory(input: CreatePostCategoryInput, actorId: string): Promise<PostCategoryRecord> {
		return this.postCategoryRepository.create(input, actorId);
	}

	updatePostCategory(
		postCategoryId: string,
		input: UpdatePostCategoryInput,
		actorId: string
	): Promise<PostCategoryRecord> {
		return this.postCategoryRepository.update(postCategoryId, input, actorId);
	}

	softDeletePostCategory(postCategoryId: string, actorId: string): Promise<void> {
		return this.postCategoryRepository.softDelete(postCategoryId, actorId);
	}

	deleteCategory(postCategoryId: string, actorId: string): Promise<void> {
		return this.postCategoryRepository.softDelete(postCategoryId, actorId);
	}

	deleteCategoriesBulk(postCategoryIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.postCategoryRepository.softDeleteMany(postCategoryIds, actorId);
	}
}

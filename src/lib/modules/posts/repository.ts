import type { Lang, PostStatus } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { PostPort } from './port';
import type { PostRecord } from './types';
import type { CreatePostInput, UpdatePostInput } from './dto';

export class PostRepository {
	constructor(private readonly postAdapter: PostPort) {}

	listActive(
		targetLanguage?: Lang,
		categorySlug?: string,
		statusFilter?: PostStatus
	): Promise<PostRecord[]> {
		return this.postAdapter.listActive(targetLanguage, categorySlug, statusFilter);
	}

	findById(postId: string): Promise<PostRecord | null> {
		return this.postAdapter.findById(postId);
	}

	findBySlug(slug: string, targetLanguage: Lang): Promise<PostRecord | null> {
		return this.postAdapter.findBySlug(slug, targetLanguage);
	}

	create(input: CreatePostInput, actorId: string): Promise<PostRecord> {
		return this.postAdapter.create(input, actorId);
	}

	update(postId: string, input: UpdatePostInput, actorId: string): Promise<PostRecord> {
		return this.postAdapter.update(postId, input, actorId);
	}

	softDelete(postId: string, actorId: string): Promise<void> {
		return this.postAdapter.softDelete(postId, actorId);
	}

	softDeleteMany(postIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.postAdapter.softDeleteMany(postIds, actorId);
	}
}

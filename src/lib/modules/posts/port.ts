import type { Lang, PostStatus } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { PostRecord } from './types';
import type { CreatePostInput, UpdatePostInput } from './dto';

export interface PostPort {
	listActive(
		targetLanguage?: Lang,
		categorySlug?: string,
		statusFilter?: PostStatus
	): Promise<PostRecord[]>;
	findById(postId: string): Promise<PostRecord | null>;
	findBySlug(slug: string, targetLanguage: Lang): Promise<PostRecord | null>;
	create(input: CreatePostInput, actorId: string): Promise<PostRecord>;
	update(postId: string, input: UpdatePostInput, actorId: string): Promise<PostRecord>;
	softDelete(postId: string, actorId: string): Promise<void>;
	softDeleteMany(postIds: string[], actorId: string): Promise<BulkDeleteResult>;
}

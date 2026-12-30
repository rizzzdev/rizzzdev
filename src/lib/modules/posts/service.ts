import type { Lang, PostStatus } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type { PostRepository } from './repository';
import type { PostRecord } from './types';
import type { CreatePostInput, UpdatePostInput } from './dto';

export class PostService {
	constructor(private readonly postRepository: PostRepository) {}

	async listActivePosts(
		targetLanguage?: Lang,
		categorySlug?: string,
		statusFilter?: PostStatus
	): Promise<PostRecord[]> {
		return this.postRepository.listActive(targetLanguage, categorySlug, statusFilter);
	}

	async listPublishedPosts(targetLanguage?: Lang, categorySlug?: string): Promise<PostRecord[]> {
		return this.postRepository.listActive(targetLanguage, categorySlug, 'PUBLISHED');
	}

	async getPostById(postId: string): Promise<PostRecord> {
		const postRecord = await this.postRepository.findById(postId);
		if (!postRecord) {
			throw new Error(`Artikel dengan ID ${postId} tidak ditemukan.`);
		}
		return postRecord;
	}

	async getPostBySlug(slug: string, targetLanguage: Lang): Promise<PostRecord> {
		const postRecord = await this.postRepository.findBySlug(slug, targetLanguage);
		if (!postRecord) {
			throw new Error(`Artikel dengan slug ${slug} (${targetLanguage}) tidak ditemukan.`);
		}
		return postRecord;
	}

	async createPost(input: CreatePostInput, actorId: string): Promise<PostRecord> {
		return this.postRepository.create(input, actorId);
	}

	async updatePost(postId: string, input: UpdatePostInput, actorId: string): Promise<PostRecord> {
		return this.postRepository.update(postId, input, actorId);
	}

	async togglePostStatus(postId: string, actorId: string): Promise<PostRecord> {
		const existingPost = await this.getPostById(postId);
		const nextStatus: PostStatus = existingPost.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
		return this.postRepository.update(postId, { status: nextStatus }, actorId);
	}

	async deletePost(postId: string, actorId: string): Promise<void> {
		return this.postRepository.softDelete(postId, actorId);
	}

	async deletePostsBulk(postIds: string[], actorId: string): Promise<BulkDeleteResult> {
		return this.postRepository.softDeleteMany(postIds, actorId);
	}
}

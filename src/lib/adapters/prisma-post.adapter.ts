import { prisma, type Lang, type Post, type PostStatus, type Prisma } from '$lib/db';
import type { BulkDeleteResult } from '$lib/modules/shared';
import type {
	PostPort,
	PostRecord,
	PostFaqItem,
	CreatePostInput,
	UpdatePostInput
} from '$lib/modules/posts';

function toStringArray(jsonValue: unknown): string[] {
	if (Array.isArray(jsonValue)) {
		return jsonValue.filter((item): item is string => typeof item === 'string');
	}
	return [];
}

function toPostFaqItems(jsonValue: unknown): PostFaqItem[] {
	if (Array.isArray(jsonValue)) {
		return jsonValue
			.filter(
				(item): item is { q: unknown; a: unknown } =>
					typeof item === 'object' && item !== null && 'q' in item && 'a' in item
			)
			.map((item) => ({
				q: String(item.q ?? ''),
				a: String(item.a ?? '')
			}));
	}
	return [];
}

function toPostRecord(entity: Post): PostRecord {
	return {
		id: entity.id,
		lang: entity.lang,
		slug: entity.slug,
		sortOrder: entity.sortOrder,
		status: entity.status,
		category: entity.category,
		date: entity.date,
		title: entity.title,
		excerpt: entity.excerpt,
		body: toStringArray(entity.body),
		faq: toPostFaqItems(entity.faq),
		related: toStringArray(entity.related),
		thumbnailUrl: entity.thumbnailUrl,
		createdAt: entity.createdAt,
		updatedAt: entity.updatedAt,
		deletedAt: entity.deletedAt,
		createdBy: entity.createdBy,
		updatedBy: entity.updatedBy,
		deletedBy: entity.deletedBy
	};
}

function toInputJsonFaq(faqItems?: PostFaqItem[]): Prisma.InputJsonValue {
	if (!faqItems) {
		return [];
	}
	const jsonObjects: Prisma.InputJsonObject[] = faqItems.map((faqItem) => ({
		q: faqItem.q,
		a: faqItem.a
	}));
	return jsonObjects;
}

export class PrismaPostAdapter implements PostPort {
	async listActive(
		targetLanguage?: Lang,
		categorySlug?: string,
		statusFilter?: PostStatus
	): Promise<PostRecord[]> {
		const whereClause = {
			deletedAt: null,
			...(targetLanguage ? { lang: targetLanguage } : {}),
			...(categorySlug ? { category: categorySlug } : {}),
			...(statusFilter ? { status: statusFilter } : {})
		};

		const postEntities = await prisma.post.findMany({
			where: whereClause,
			orderBy: { sortOrder: 'asc' }
		});

		return postEntities.map(toPostRecord);
	}

	async findById(postId: string): Promise<PostRecord | null> {
		const foundPost = await prisma.post.findFirst({
			where: {
				id: postId,
				deletedAt: null
			}
		});

		if (!foundPost) {
			return null;
		}

		return toPostRecord(foundPost);
	}

	async findBySlug(slug: string, targetLanguage: Lang): Promise<PostRecord | null> {
		const foundPost = await prisma.post.findFirst({
			where: {
				slug,
				lang: targetLanguage,
				deletedAt: null
			}
		});

		if (!foundPost) {
			return null;
		}

		return toPostRecord(foundPost);
	}

	async create(postInput: CreatePostInput, actorId: string): Promise<PostRecord> {
		const createdPost = await prisma.post.create({
			data: {
				lang: postInput.lang,
				slug: postInput.slug,
				sortOrder: postInput.sortOrder ?? 0,
				status: postInput.status ?? 'PUBLISHED',
				category: postInput.category ?? '',
				date: postInput.date ?? '',
				title: postInput.title ?? '',
				excerpt: postInput.excerpt ?? '',
				body: postInput.body ?? [],
				faq: toInputJsonFaq(postInput.faq),
				related: postInput.related ?? [],
				thumbnailUrl: postInput.thumbnailUrl ?? '',
				createdBy: actorId
			}
		});

		return toPostRecord(createdPost);
	}

	async update(postId: string, postInput: UpdatePostInput, actorId: string): Promise<PostRecord> {
		const updatedPost = await prisma.post.update({
			where: { id: postId },
			data: {
				...(postInput.lang !== undefined ? { lang: postInput.lang } : {}),
				...(postInput.slug !== undefined ? { slug: postInput.slug } : {}),
				...(postInput.sortOrder !== undefined ? { sortOrder: postInput.sortOrder } : {}),
				...(postInput.status !== undefined ? { status: postInput.status } : {}),
				...(postInput.category !== undefined ? { category: postInput.category } : {}),
				...(postInput.date !== undefined ? { date: postInput.date } : {}),
				...(postInput.title !== undefined ? { title: postInput.title } : {}),
				...(postInput.excerpt !== undefined ? { excerpt: postInput.excerpt } : {}),
				...(postInput.body !== undefined ? { body: postInput.body } : {}),
				...(postInput.faq !== undefined ? { faq: toInputJsonFaq(postInput.faq) } : {}),
				...(postInput.related !== undefined ? { related: postInput.related } : {}),
				...(postInput.thumbnailUrl !== undefined ? { thumbnailUrl: postInput.thumbnailUrl } : {}),
				updatedBy: actorId
			}
		});

		return toPostRecord(updatedPost);
	}

	async softDelete(postId: string, actorId: string): Promise<void> {
		await prisma.post.update({
			where: { id: postId },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});
	}

	async softDeleteMany(postIds: string[], actorId: string): Promise<BulkDeleteResult> {
		if (postIds.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetRecords = await prisma.post.findMany({
			where: { id: { in: postIds }, deletedAt: null },
			select: { id: true, title: true, slug: true, lang: true }
		});
		if (targetRecords.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetIds = targetRecords.map((item) => item.id);
		const updateResult = await prisma.post.updateMany({
			where: { id: { in: targetIds }, deletedAt: null },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});

		return {
			deletedCount: updateResult.count,
			deletedItems: targetRecords.map((item) => ({
				id: item.id,
				label: item.title,
				slug: item.slug,
				lang: item.lang
			}))
		};
	}
}

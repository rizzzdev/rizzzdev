import { prisma, type MediaAsset } from '$lib/db';
import type {
	CreateMediaAssetInput,
	MediaAssetRecord,
	MediaListFilter,
	MediaPort,
	MediaUsageReference,
	UpdateMediaAssetInput
} from '$lib/modules/media';

function toMediaAssetRecord(entity: MediaAsset): MediaAssetRecord {
	return {
		id: entity.id,
		filename: entity.filename,
		url: entity.url,
		mimeType: entity.mimeType,
		sizeBytes: entity.sizeBytes,
		width: entity.width,
		height: entity.height,
		defaultAlt: entity.defaultAlt,
		sha256Hash: entity.sha256Hash,
		createdAt: entity.createdAt,
		updatedAt: entity.updatedAt,
		deletedAt: entity.deletedAt,
		createdBy: entity.createdBy,
		updatedBy: entity.updatedBy,
		deletedBy: entity.deletedBy
	};
}

function galleryContainsUrl(galleryJson: unknown, targetUrl: string): boolean {
	if (!Array.isArray(galleryJson)) {
		return false;
	}
	return galleryJson.some((entry) => {
		if (typeof entry === 'object' && entry !== null) {
			const record = entry as Record<string, unknown>;
			return record.url === targetUrl;
		}
		return false;
	});
}

function bodyContainsUrl(bodyJson: unknown, targetUrl: string): boolean {
	if (!Array.isArray(bodyJson)) {
		return false;
	}
	return bodyJson.some((blockItem) => typeof blockItem === 'string' && blockItem.includes(targetUrl));
}

export class PrismaMediaAdapter implements MediaPort {
	async listActive(filter?: Pick<MediaListFilter, 'search'>): Promise<MediaAssetRecord[]> {
		const trimmedSearch = filter?.search?.trim();
		const mediaEntities = await prisma.mediaAsset.findMany({
			where: {
				deletedAt: null,
				...(trimmedSearch
					? {
							OR: [
								{ filename: { contains: trimmedSearch, mode: 'insensitive' } },
								{ defaultAlt: { contains: trimmedSearch, mode: 'insensitive' } }
							]
						}
					: {})
			},
			orderBy: { createdAt: 'desc' }
		});

		return mediaEntities.map(toMediaAssetRecord);
	}

	async findById(mediaId: string): Promise<MediaAssetRecord | null> {
		const foundAsset = await prisma.mediaAsset.findFirst({
			where: { id: mediaId, deletedAt: null }
		});
		return foundAsset ? toMediaAssetRecord(foundAsset) : null;
	}

	async findByIds(mediaIds: string[]): Promise<MediaAssetRecord[]> {
		if (mediaIds.length === 0) {
			return [];
		}
		const foundAssets = await prisma.mediaAsset.findMany({
			where: { id: { in: mediaIds }, deletedAt: null }
		});
		return foundAssets.map(toMediaAssetRecord);
	}

	async findByUrl(url: string): Promise<MediaAssetRecord | null> {
		const foundAsset = await prisma.mediaAsset.findFirst({
			where: { url, deletedAt: null }
		});
		return foundAsset ? toMediaAssetRecord(foundAsset) : null;
	}

	async findBySha256Hash(sha256Hash: string): Promise<MediaAssetRecord | null> {
		if (!sha256Hash) {
			return null;
		}
		const foundAsset = await prisma.mediaAsset.findFirst({
			where: { sha256Hash, deletedAt: null }
		});
		return foundAsset ? toMediaAssetRecord(foundAsset) : null;
	}

	async create(input: CreateMediaAssetInput, actorId: string): Promise<MediaAssetRecord> {
		const createdAsset = await prisma.mediaAsset.create({
			data: {
				filename: input.filename,
				url: input.url,
				mimeType: input.mimeType,
				sizeBytes: input.sizeBytes,
				width: input.width,
				height: input.height,
				defaultAlt: input.defaultAlt ?? '',
				sha256Hash: input.sha256Hash ?? '',
				createdBy: actorId
			}
		});
		return toMediaAssetRecord(createdAsset);
	}

	async update(
		mediaId: string,
		input: UpdateMediaAssetInput,
		actorId: string
	): Promise<MediaAssetRecord> {
		const updatedAsset = await prisma.mediaAsset.update({
			where: { id: mediaId },
			data: {
				...(input.defaultAlt !== undefined ? { defaultAlt: input.defaultAlt } : {}),
				updatedBy: actorId
			}
		});
		return toMediaAssetRecord(updatedAsset);
	}

	async softDelete(mediaId: string, actorId: string): Promise<void> {
		await prisma.mediaAsset.update({
			where: { id: mediaId },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});
	}

	async softDeleteMany(mediaIds: string[], actorId: string): Promise<number> {
		if (mediaIds.length === 0) {
			return 0;
		}
		const result = await prisma.mediaAsset.updateMany({
			where: { id: { in: mediaIds }, deletedAt: null },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});
		return result.count;
	}

	async findUsagesByUrl(url: string): Promise<MediaUsageReference[]> {
		const usagesMap = await this.findUsagesByUrls([url]);
		return usagesMap[url] ?? [];
	}

	async findUsagesByUrls(urls: string[]): Promise<Record<string, MediaUsageReference[]>> {
		const uniqueUrls = Array.from(new Set(urls.filter((url) => url.length > 0)));
		const referencesByUrl: Record<string, MediaUsageReference[]> = {};
		for (const url of uniqueUrls) {
			referencesByUrl[url] = [];
		}
		if (uniqueUrls.length === 0) {
			return referencesByUrl;
		}

		const [activeServices, activeProjects, activePosts] = await Promise.all([
			prisma.service.findMany({
				where: { deletedAt: null },
				select: { id: true, slug: true, title: true, lang: true, thumbnailUrl: true, gallery: true }
			}),
			prisma.project.findMany({
				where: { deletedAt: null },
				select: { id: true, slug: true, title: true, lang: true, thumbnailUrl: true, gallery: true }
			}),
			prisma.post.findMany({
				where: { deletedAt: null },
				select: { id: true, slug: true, title: true, lang: true, thumbnailUrl: true, body: true }
			})
		]);

		for (const url of uniqueUrls) {
			const references: MediaUsageReference[] = referencesByUrl[url];

			for (const serviceItem of activeServices) {
				if (serviceItem.thumbnailUrl === url) {
					references.push({
						entityType: 'SERVICE',
						id: serviceItem.id,
						slug: serviceItem.slug,
						title: serviceItem.title,
						lang: serviceItem.lang,
						field: 'thumbnail'
					});
				} else if (galleryContainsUrl(serviceItem.gallery, url)) {
					references.push({
						entityType: 'SERVICE',
						id: serviceItem.id,
						slug: serviceItem.slug,
						title: serviceItem.title,
						lang: serviceItem.lang,
						field: 'gallery'
					});
				}
			}

			for (const projectItem of activeProjects) {
				if (projectItem.thumbnailUrl === url) {
					references.push({
						entityType: 'PROJECT',
						id: projectItem.id,
						slug: projectItem.slug,
						title: projectItem.title,
						lang: projectItem.lang,
						field: 'thumbnail'
					});
				} else if (galleryContainsUrl(projectItem.gallery, url)) {
					references.push({
						entityType: 'PROJECT',
						id: projectItem.id,
						slug: projectItem.slug,
						title: projectItem.title,
						lang: projectItem.lang,
						field: 'gallery'
					});
				}
			}

			for (const postItem of activePosts) {
				if (postItem.thumbnailUrl === url) {
					references.push({
						entityType: 'POST',
						id: postItem.id,
						slug: postItem.slug,
						title: postItem.title,
						lang: postItem.lang,
						field: 'thumbnail'
					});
				} else if (bodyContainsUrl(postItem.body, url)) {
					references.push({
						entityType: 'POST',
						id: postItem.id,
						slug: postItem.slug,
						title: postItem.title,
						lang: postItem.lang,
						field: 'body'
					});
				}
			}
		}

		return referencesByUrl;
	}
}

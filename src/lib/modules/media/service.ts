import type { StoredImageSummary } from '$lib/modules/file-storage';
import type { MediaRepository } from './repository';
import type {
	CreateMediaAssetInput,
	MediaAssetRecord,
	MediaAssetWithUsage,
	MediaListFilter,
	MediaUsageFilter,
	MediaUsageReference,
	UpdateMediaAssetInput
} from './types';
import { deriveReadableAltFromFilename } from './validator';

function matchesUsageFilter(
	assetWithUsage: MediaAssetWithUsage,
	usageFilter?: MediaUsageFilter
): boolean {
	if (!usageFilter || usageFilter === 'ALL') {
		return true;
	}
	if (usageFilter === 'UNUSED') {
		return assetWithUsage.usageCount === 0;
	}
	const targetEntityType = usageFilter === 'BLOG' ? 'POST' : usageFilter;
	return assetWithUsage.usages.some((usageItem) => usageItem.entityType === targetEntityType);
}

export class MediaService {
	constructor(private readonly mediaRepository: MediaRepository) {}

	async listActiveMedia(filter?: Pick<MediaListFilter, 'search'>): Promise<MediaAssetRecord[]> {
		return this.mediaRepository.listActive(filter);
	}

	async listActiveMediaWithUsage(filter?: MediaListFilter): Promise<MediaAssetWithUsage[]> {
		const assets = await this.mediaRepository.listActive({ search: filter?.search });
		const enrichedAssets = await Promise.all(
			assets.map(async (assetItem) => {
				const usages = await this.mediaRepository.findUsagesByUrl(assetItem.url);
				return {
					...assetItem,
					usages,
					usageCount: usages.length
				};
			})
		);

		return enrichedAssets.filter((assetWithUsage) =>
			matchesUsageFilter(assetWithUsage, filter?.usage)
		);
	}

	async getMediaById(mediaId: string): Promise<MediaAssetRecord | null> {
		return this.mediaRepository.findById(mediaId);
	}

	async findDuplicateBySha256(sha256Hash: string): Promise<MediaAssetRecord | null> {
		if (!sha256Hash) {
			return null;
		}
		return this.mediaRepository.findBySha256Hash(sha256Hash);
	}

	async registerAsset(input: CreateMediaAssetInput, actorId: string): Promise<MediaAssetRecord> {
		const resolvedAlt = input.defaultAlt?.trim() || deriveReadableAltFromFilename(input.filename);
		return this.mediaRepository.create(
			{
				...input,
				defaultAlt: resolvedAlt,
				sha256Hash: input.sha256Hash ?? ''
			},
			actorId
		);
	}

	async registerOrReuseAsset(
		input: CreateMediaAssetInput,
		actorId: string
	): Promise<{ asset: MediaAssetRecord; deduplicated: boolean }> {
		if (input.sha256Hash) {
			const existingAsset = await this.mediaRepository.findBySha256Hash(input.sha256Hash);
			if (existingAsset) {
				return { asset: existingAsset, deduplicated: true };
			}
		}
		const createdAsset = await this.registerAsset(input, actorId);
		return { asset: createdAsset, deduplicated: false };
	}

	async syncStoredImages(
		storedImages: StoredImageSummary[],
		actorId: string
	): Promise<{ importedCount: number; assets: MediaAssetRecord[] }> {
		const importedAssets: MediaAssetRecord[] = [];
		for (const imageSummary of storedImages) {
			const existingByUrl = await this.mediaRepository.findByUrl(imageSummary.url);
			if (existingByUrl) {
				continue;
			}
			const createdAsset = await this.registerAsset(
				{
					filename: imageSummary.filename,
					url: imageSummary.url,
					mimeType: imageSummary.mimeType,
					sizeBytes: imageSummary.sizeBytes,
					width: imageSummary.width,
					height: imageSummary.height,
					sha256Hash: imageSummary.sha256Hash
				},
				actorId
			);
			importedAssets.push(createdAsset);
		}
		return {
			importedCount: importedAssets.length,
			assets: importedAssets
		};
	}

	async updateAssetMetadata(
		mediaId: string,
		input: UpdateMediaAssetInput,
		actorId: string
	): Promise<MediaAssetRecord> {
		return this.mediaRepository.update(mediaId, input, actorId);
	}

	async getUsages(mediaId: string): Promise<MediaUsageReference[]> {
		const asset = await this.mediaRepository.findById(mediaId);
		if (!asset) {
			return [];
		}
		return this.mediaRepository.findUsagesByUrl(asset.url);
	}

	async deleteAsset(
		mediaId: string,
		actorId: string,
		forceDelete = false
	): Promise<{ deletedAsset: MediaAssetRecord; usages: MediaUsageReference[] }> {
		const existingAsset = await this.mediaRepository.findById(mediaId);
		if (!existingAsset) {
			throw new Error('Aset media tidak ditemukan.');
		}

		const usages = await this.mediaRepository.findUsagesByUrl(existingAsset.url);
		if (usages.length > 0 && !forceDelete) {
			throw new Error(
				`Media sedang digunakan di ${usages.length} konten (${usages
					.map((usageItem) => usageItem.title)
					.slice(0, 2)
					.join(', ')}). Konfirmasi hapus paksa jika tetap ingin menghapus.`
			);
		}

		await this.mediaRepository.softDelete(mediaId, actorId);
		return { deletedAsset: existingAsset, usages };
	}
}

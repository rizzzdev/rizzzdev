import type {
	CreateMediaAssetInput,
	MediaAssetRecord,
	MediaListFilter,
	MediaPort,
	MediaUsageReference,
	UpdateMediaAssetInput
} from '$lib/modules/media';

export class InMemoryMediaAdapter implements MediaPort {
	private records: MediaAssetRecord[] = [];
	private usageResolver?: (url: string) => Promise<MediaUsageReference[]>;

	constructor(
		initialRecords: MediaAssetRecord[] = [],
		usageResolver?: (url: string) => Promise<MediaUsageReference[]>
	) {
		this.records = [...initialRecords];
		this.usageResolver = usageResolver;
	}

	async listActive(filter?: Pick<MediaListFilter, 'search'>): Promise<MediaAssetRecord[]> {
		const normalizedSearch = filter?.search?.trim().toLowerCase() ?? '';
		return this.records
			.filter((assetItem) => {
				if (assetItem.deletedAt !== null) {
					return false;
				}
				if (normalizedSearch) {
					const matchesFilename = assetItem.filename.toLowerCase().includes(normalizedSearch);
					const matchesAlt = assetItem.defaultAlt.toLowerCase().includes(normalizedSearch);
					return matchesFilename || matchesAlt;
				}
				return true;
			})
			.sort((firstAsset, secondAsset) => secondAsset.createdAt.getTime() - firstAsset.createdAt.getTime());
	}

	async findById(mediaId: string): Promise<MediaAssetRecord | null> {
		const foundAsset = this.records.find(
			(assetItem) => assetItem.id === mediaId && assetItem.deletedAt === null
		);
		return foundAsset ?? null;
	}

	async findByIds(mediaIds: string[]): Promise<MediaAssetRecord[]> {
		const idSet = new Set(mediaIds);
		return this.records.filter((assetItem) => assetItem.deletedAt === null && idSet.has(assetItem.id));
	}

	async findByUrl(url: string): Promise<MediaAssetRecord | null> {
		const foundAsset = this.records.find(
			(assetItem) => assetItem.url === url && assetItem.deletedAt === null
		);
		return foundAsset ?? null;
	}

	async findBySha256Hash(sha256Hash: string): Promise<MediaAssetRecord | null> {
		if (!sha256Hash) {
			return null;
		}
		const foundAsset = this.records.find(
			(assetItem) => assetItem.sha256Hash === sha256Hash && assetItem.deletedAt === null
		);
		return foundAsset ?? null;
	}

	async create(input: CreateMediaAssetInput, actorId: string): Promise<MediaAssetRecord> {
		const createdAsset: MediaAssetRecord = {
			id: `media-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
			filename: input.filename,
			url: input.url,
			mimeType: input.mimeType,
			sizeBytes: input.sizeBytes,
			width: input.width,
			height: input.height,
			defaultAlt: input.defaultAlt ?? '',
			sha256Hash: input.sha256Hash ?? '',
			createdAt: new Date(),
			updatedAt: new Date(),
			deletedAt: null,
			createdBy: actorId,
			updatedBy: null,
			deletedBy: null
		};
		this.records.push(createdAsset);
		return createdAsset;
	}

	async update(
		mediaId: string,
		input: UpdateMediaAssetInput,
		actorId: string
	): Promise<MediaAssetRecord> {
		const targetIndex = this.records.findIndex(
			(assetItem) => assetItem.id === mediaId && assetItem.deletedAt === null
		);
		if (targetIndex === -1) {
			throw new Error(`Aset media ${mediaId} tidak ditemukan.`);
		}

		const existingAsset = this.records[targetIndex];
		const updatedAsset: MediaAssetRecord = {
			...existingAsset,
			defaultAlt: input.defaultAlt ?? existingAsset.defaultAlt,
			updatedAt: new Date(),
			updatedBy: actorId
		};
		this.records[targetIndex] = updatedAsset;
		return updatedAsset;
	}

	async softDelete(mediaId: string, actorId: string): Promise<void> {
		const targetIndex = this.records.findIndex(
			(assetItem) => assetItem.id === mediaId && assetItem.deletedAt === null
		);
		if (targetIndex !== -1) {
			this.records[targetIndex] = {
				...this.records[targetIndex],
				deletedAt: new Date(),
				deletedBy: actorId
			};
		}
	}

	async softDeleteMany(mediaIds: string[], actorId: string): Promise<number> {
		const idSet = new Set(mediaIds);
		const now = new Date();
		let deletedCount = 0;
		this.records = this.records.map((assetItem) => {
			if (assetItem.deletedAt === null && idSet.has(assetItem.id)) {
				deletedCount += 1;
				return { ...assetItem, deletedAt: now, deletedBy: actorId };
			}
			return assetItem;
		});
		return deletedCount;
	}

	async findUsagesByUrl(url: string): Promise<MediaUsageReference[]> {
		if (this.usageResolver) {
			return this.usageResolver(url);
		}
		return [];
	}

	async findUsagesByUrls(urls: string[]): Promise<Record<string, MediaUsageReference[]>> {
		const result: Record<string, MediaUsageReference[]> = {};
		for (const url of urls) {
			result[url] = this.usageResolver ? await this.usageResolver(url) : [];
		}
		return result;
	}
}

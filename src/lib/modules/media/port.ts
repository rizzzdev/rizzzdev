import type {
	CreateMediaAssetInput,
	MediaAssetRecord,
	MediaListFilter,
	MediaUsageReference,
	UpdateMediaAssetInput
} from './types';

export interface MediaPort {
	listActive(filter?: Pick<MediaListFilter, 'search'>): Promise<MediaAssetRecord[]>;
	findById(mediaId: string): Promise<MediaAssetRecord | null>;
	findByIds(mediaIds: string[]): Promise<MediaAssetRecord[]>;
	findByUrl(url: string): Promise<MediaAssetRecord | null>;
	findBySha256Hash(sha256Hash: string): Promise<MediaAssetRecord | null>;
	create(input: CreateMediaAssetInput, actorId: string): Promise<MediaAssetRecord>;
	update(mediaId: string, input: UpdateMediaAssetInput, actorId: string): Promise<MediaAssetRecord>;
	softDelete(mediaId: string, actorId: string): Promise<void>;
	softDeleteMany(mediaIds: string[], actorId: string): Promise<number>;
	findUsagesByUrl(url: string): Promise<MediaUsageReference[]>;
	findUsagesByUrls(urls: string[]): Promise<Record<string, MediaUsageReference[]>>;
}

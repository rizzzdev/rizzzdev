import type { MediaPort } from './port';
import type {
	CreateMediaAssetInput,
	MediaAssetRecord,
	MediaListFilter,
	MediaUsageReference,
	UpdateMediaAssetInput
} from './types';

export class MediaRepository {
	constructor(private readonly mediaAdapter: MediaPort) {}

	listActive(filter?: Pick<MediaListFilter, 'search'>): Promise<MediaAssetRecord[]> {
		return this.mediaAdapter.listActive(filter);
	}

	findById(mediaId: string): Promise<MediaAssetRecord | null> {
		return this.mediaAdapter.findById(mediaId);
	}

	findByUrl(url: string): Promise<MediaAssetRecord | null> {
		return this.mediaAdapter.findByUrl(url);
	}

	findBySha256Hash(sha256Hash: string): Promise<MediaAssetRecord | null> {
		return this.mediaAdapter.findBySha256Hash(sha256Hash);
	}

	create(input: CreateMediaAssetInput, actorId: string): Promise<MediaAssetRecord> {
		return this.mediaAdapter.create(input, actorId);
	}

	update(mediaId: string, input: UpdateMediaAssetInput, actorId: string): Promise<MediaAssetRecord> {
		return this.mediaAdapter.update(mediaId, input, actorId);
	}

	softDelete(mediaId: string, actorId: string): Promise<void> {
		return this.mediaAdapter.softDelete(mediaId, actorId);
	}

	findUsagesByUrl(url: string): Promise<MediaUsageReference[]> {
		return this.mediaAdapter.findUsagesByUrl(url);
	}
}

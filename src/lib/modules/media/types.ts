import type { Lang } from '$lib/db';

export type MediaUsageFilter = 'ALL' | 'PROJECT' | 'SERVICE' | 'BLOG' | 'UNUSED';

export interface MediaAssetRecord {
	id: string;
	filename: string;
	url: string;
	mimeType: string;
	sizeBytes: number;
	width: number;
	height: number;
	defaultAlt: string;
	sha256Hash: string;
	createdAt: Date;
	updatedAt: Date;
	deletedAt: Date | null;
	createdBy: string | null;
	updatedBy: string | null;
	deletedBy: string | null;
}

export interface CreateMediaAssetInput {
	filename: string;
	url: string;
	mimeType: string;
	sizeBytes: number;
	width: number;
	height: number;
	defaultAlt?: string;
	sha256Hash?: string;
}

export interface UpdateMediaAssetInput {
	defaultAlt?: string;
}

export interface MediaListFilter {
	search?: string;
	usage?: MediaUsageFilter;
}

export interface MediaUsageReference {
	entityType: 'SERVICE' | 'PROJECT' | 'POST';
	id: string;
	slug: string;
	title: string;
	lang: Lang;
	field: 'thumbnail' | 'gallery' | 'body';
}

export interface MediaAssetWithUsage extends MediaAssetRecord {
	usages: MediaUsageReference[];
	usageCount: number;
}

export interface BlockedMediaAssetUsage {
	id: string;
	filename: string;
	url: string;
	usages: MediaUsageReference[];
}

export type BulkDeleteMediaResult =
	| {
			status: 'blocked';
			blockedAssets: BlockedMediaAssetUsage[];
	  }
	| {
			status: 'deleted';
			deletedAssets: MediaAssetRecord[];
			usagesByUrl: Record<string, MediaUsageReference[]>;
	  };

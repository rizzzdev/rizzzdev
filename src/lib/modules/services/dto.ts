import type { Lang } from '$lib/db';
import type { GalleryMediaItem, ValueLabelPair } from '$lib/data';

export interface CreateServiceInput {
	lang: Lang;
	slug: string;
	sortOrder?: number;
	num?: string;
	title: string;
	tagline?: string;
	blurb?: string;
	tags?: string[];
	intro?: string[];
	features?: ValueLabelPair[];
	deliverables?: string[];
	stack?: string[];
	outcomes?: ValueLabelPair[];
	related?: string[];
	thumbnailUrl?: string;
	gallery?: GalleryMediaItem[];
}

export type UpdateServiceInput = Partial<CreateServiceInput>;

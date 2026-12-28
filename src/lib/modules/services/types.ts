import type { Lang } from '$lib/db';
import type { GalleryMediaItem, ValueLabelPair } from '$lib/data';

export interface ServiceRecord {
	id: string;
	lang: Lang;
	slug: string;
	sortOrder: number;
	num: string;
	title: string;
	tagline: string;
	blurb: string;
	tags: string[];
	intro: string[];
	features: ValueLabelPair[];
	deliverables: string[];
	stack: string[];
	outcomes: ValueLabelPair[];
	related: string[];
	thumbnailUrl: string;
	gallery: GalleryMediaItem[];
	createdAt: Date;
	updatedAt: Date;
	deletedAt: Date | null;
	createdBy: string | null;
	updatedBy: string | null;
	deletedBy: string | null;
}

import type { Lang } from '$lib/db';
import type { GalleryMediaItem, ValueLabelPair } from '$lib/data';

export interface ProjectRecord {
	id: string;
	lang: Lang;
	slug: string;
	sortOrder: number;
	category: string;
	year: string;
	title: string;
	summary: string;
	problem: string;
	solution: string[];
	kpis: ValueLabelPair[];
	features: ValueLabelPair[];
	stack: string[];
	demoUrl: string;
	githubUrl: string;
	related: string[];
	thumbnailUrl: string;
	gallery: GalleryMediaItem[];
	selected: boolean;
	createdAt: Date;
	updatedAt: Date;
	deletedAt: Date | null;
	createdBy: string | null;
	updatedBy: string | null;
	deletedBy: string | null;
}

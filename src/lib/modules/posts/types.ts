import type { Lang } from '$lib/db';

export interface PostFaqItem {
	q: string;
	a: string;
}

export interface PostRecord {
	id: string;
	lang: Lang;
	slug: string;
	sortOrder: number;
	category: string;
	date: string;
	title: string;
	excerpt: string;
	body: string[];
	faq: PostFaqItem[];
	related: string[];
	thumbnailUrl: string;
	createdAt: Date;
	updatedAt: Date;
	deletedAt: Date | null;
	createdBy: string | null;
	updatedBy: string | null;
	deletedBy: string | null;
}

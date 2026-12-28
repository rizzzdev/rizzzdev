import type { Lang, PostStatus } from '$lib/db';

export type { PostStatus };

export interface PostFaqItem {
	q: string;
	a: string;
}

export interface PostRecord {
	id: string;
	lang: Lang;
	slug: string;
	sortOrder: number;
	status: PostStatus;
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

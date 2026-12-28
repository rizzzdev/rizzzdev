import type { Lang, PostStatus } from '$lib/db';
import type { PostFaqItem } from './types';

export interface CreatePostInput {
	lang: Lang;
	slug: string;
	sortOrder?: number;
	status?: PostStatus;
	category?: string;
	date?: string;
	title: string;
	excerpt?: string;
	body?: string[];
	faq?: PostFaqItem[];
	related?: string[];
	thumbnailUrl?: string;
}

export type UpdatePostInput = Partial<CreatePostInput>;

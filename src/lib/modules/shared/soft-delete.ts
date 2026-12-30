import type { Lang } from '$lib/db';

export interface SoftDeletableFields {
	createdAt: Date;
	updatedAt: Date;
	deletedAt: Date | null;
	createdBy: string | null;
	updatedBy: string | null;
	deletedBy: string | null;
}

export interface ActorContext {
	actorId: string;
}

export interface BulkDeletedItemSummary {
	id: string;
	label: string;
	slug?: string;
	lang?: Lang;
}

export interface BulkDeleteResult {
	deletedCount: number;
	deletedItems: BulkDeletedItemSummary[];
}

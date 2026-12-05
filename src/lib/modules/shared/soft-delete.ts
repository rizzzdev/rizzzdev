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

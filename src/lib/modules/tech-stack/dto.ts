export interface CreateTechStackInput {
	slug: string;
	name: string;
	role: string;
	sortOrder?: number;
}

export type UpdateTechStackInput = Partial<CreateTechStackInput>;

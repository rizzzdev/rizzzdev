import { prisma, type Lang, type Service, type Prisma } from '$lib/db';
import type { ValueLabelPair } from '$lib/data';
import {
	toGalleryMediaArray,
	toInputJsonGallery,
	type BulkDeleteResult
} from '$lib/modules/shared';
import type {
	ServicePort,
	ServiceRecord,
	CreateServiceInput,
	UpdateServiceInput
} from '$lib/modules/services';

function toStringArray(jsonValue: unknown): string[] {
	if (Array.isArray(jsonValue)) {
		return jsonValue.filter((item): item is string => typeof item === 'string');
	}
	return [];
}

function toValueLabelPairArray(jsonValue: unknown): ValueLabelPair[] {
	if (Array.isArray(jsonValue)) {
		return jsonValue
			.map((item) => {
				if (typeof item === 'object' && item !== null) {
					const record = item as Record<string, unknown>;
					return {
						value: typeof record.value === 'string' ? record.value : String(record.value ?? ''),
						label: typeof record.label === 'string' ? record.label : String(record.label ?? '')
					};
				}
				if (typeof item === 'string') {
					return { value: '', label: item };
				}
				return null;
			})
			.filter((item): item is ValueLabelPair => item !== null);
	}
	return [];
}

function toInputJsonPairs(pairs?: ValueLabelPair[]): Prisma.InputJsonValue {
	if (!pairs) {
		return [];
	}
	return pairs.map((pairItem) => ({
		value: pairItem.value,
		label: pairItem.label
	}));
}

function toServiceRecord(entity: Service): ServiceRecord {
	return {
		id: entity.id,
		lang: entity.lang,
		slug: entity.slug,
		sortOrder: entity.sortOrder,
		num: entity.num,
		title: entity.title,
		tagline: entity.tagline,
		blurb: entity.blurb,
		tags: toStringArray(entity.tags),
		intro: toStringArray(entity.intro),
		features: toValueLabelPairArray(entity.features),
		deliverables: toStringArray(entity.deliverables),
		stack: toStringArray(entity.stack),
		outcomes: toValueLabelPairArray(entity.outcomes),
		related: toStringArray(entity.related),
		thumbnailUrl: entity.thumbnailUrl,
		gallery: toGalleryMediaArray(entity.gallery),
		createdAt: entity.createdAt,
		updatedAt: entity.updatedAt,
		deletedAt: entity.deletedAt,
		createdBy: entity.createdBy,
		updatedBy: entity.updatedBy,
		deletedBy: entity.deletedBy
	};
}

export class PrismaServiceAdapter implements ServicePort {
	async listActive(targetLanguage?: Lang): Promise<ServiceRecord[]> {
		const whereClause = {
			deletedAt: null,
			...(targetLanguage ? { lang: targetLanguage } : {})
		};

		const serviceEntities = await prisma.service.findMany({
			where: whereClause,
			orderBy: { sortOrder: 'asc' }
		});

		return serviceEntities.map(toServiceRecord);
	}

	async findById(serviceId: string): Promise<ServiceRecord | null> {
		const foundService = await prisma.service.findFirst({
			where: {
				id: serviceId,
				deletedAt: null
			}
		});

		if (!foundService) {
			return null;
		}

		return toServiceRecord(foundService);
	}

	async findBySlug(slug: string, targetLanguage: Lang): Promise<ServiceRecord | null> {
		const foundService = await prisma.service.findFirst({
			where: {
				slug,
				lang: targetLanguage,
				deletedAt: null
			}
		});

		if (!foundService) {
			return null;
		}

		return toServiceRecord(foundService);
	}

	async create(serviceInput: CreateServiceInput, actorId: string): Promise<ServiceRecord> {
		const createdService = await prisma.service.create({
			data: {
				lang: serviceInput.lang,
				slug: serviceInput.slug,
				sortOrder: serviceInput.sortOrder ?? 0,
				num: serviceInput.num ?? '',
				title: serviceInput.title ?? '',
				tagline: serviceInput.tagline ?? '',
				blurb: serviceInput.blurb ?? '',
				tags: serviceInput.tags ?? [],
				intro: serviceInput.intro ?? [],
				features: toInputJsonPairs(serviceInput.features),
				deliverables: serviceInput.deliverables ?? [],
				stack: serviceInput.stack ?? [],
				outcomes: toInputJsonPairs(serviceInput.outcomes),
				related: serviceInput.related ?? [],
				thumbnailUrl: serviceInput.thumbnailUrl ?? '',
				gallery: toInputJsonGallery(serviceInput.gallery),
				createdBy: actorId
			}
		});

		return toServiceRecord(createdService);
	}

	async update(
		serviceId: string,
		serviceInput: UpdateServiceInput,
		actorId: string
	): Promise<ServiceRecord> {
		const updatedService = await prisma.service.update({
			where: { id: serviceId },
			data: {
				...(serviceInput.lang !== undefined ? { lang: serviceInput.lang } : {}),
				...(serviceInput.slug !== undefined ? { slug: serviceInput.slug } : {}),
				...(serviceInput.sortOrder !== undefined ? { sortOrder: serviceInput.sortOrder } : {}),
				...(serviceInput.num !== undefined ? { num: serviceInput.num } : {}),
				...(serviceInput.title !== undefined ? { title: serviceInput.title } : {}),
				...(serviceInput.tagline !== undefined ? { tagline: serviceInput.tagline } : {}),
				...(serviceInput.blurb !== undefined ? { blurb: serviceInput.blurb } : {}),
				...(serviceInput.tags !== undefined ? { tags: serviceInput.tags } : {}),
				...(serviceInput.intro !== undefined ? { intro: serviceInput.intro } : {}),
				...(serviceInput.features !== undefined
					? { features: toInputJsonPairs(serviceInput.features) }
					: {}),
				...(serviceInput.deliverables !== undefined
					? { deliverables: serviceInput.deliverables }
					: {}),
				...(serviceInput.stack !== undefined ? { stack: serviceInput.stack } : {}),
				...(serviceInput.outcomes !== undefined
					? { outcomes: toInputJsonPairs(serviceInput.outcomes) }
					: {}),
				...(serviceInput.related !== undefined ? { related: serviceInput.related } : {}),
				...(serviceInput.thumbnailUrl !== undefined
					? { thumbnailUrl: serviceInput.thumbnailUrl }
					: {}),
				...(serviceInput.gallery !== undefined
					? { gallery: toInputJsonGallery(serviceInput.gallery) }
					: {}),
				updatedBy: actorId
			}
		});

		return toServiceRecord(updatedService);
	}

	async softDelete(serviceId: string, actorId: string): Promise<void> {
		await prisma.service.update({
			where: { id: serviceId },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});
	}

	async softDeleteMany(serviceIds: string[], actorId: string): Promise<BulkDeleteResult> {
		if (serviceIds.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetRecords = await prisma.service.findMany({
			where: { id: { in: serviceIds }, deletedAt: null },
			select: { id: true, title: true, slug: true, lang: true }
		});
		if (targetRecords.length === 0) {
			return { deletedCount: 0, deletedItems: [] };
		}

		const targetIds = targetRecords.map((item) => item.id);
		const updateResult = await prisma.service.updateMany({
			where: { id: { in: targetIds }, deletedAt: null },
			data: {
				deletedAt: new Date(),
				deletedBy: actorId
			}
		});

		return {
			deletedCount: updateResult.count,
			deletedItems: targetRecords.map((item) => ({
				id: item.id,
				label: item.title,
				slug: item.slug,
				lang: item.lang
			}))
		};
	}
}

import { json } from '@sveltejs/kit';
import { z } from 'zod';
import type { RequestHandler } from './$types';
import {
	auditLogService,
	postCategoryService,
	projectCategoryService,
	techStackService
} from '$lib/container';
import { bulkDeleteIdsSchema, dedupeIds } from '$lib/modules/shared';

const masterBulkDeleteSchema = bulkDeleteIdsSchema.extend({
	kind: z.enum(['tech-stack', 'post-category', 'project-category'])
});

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.adminSession) {
		return json({ success: false, message: 'Unauthorized' }, { status: 401 });
	}

	let rawBody: unknown;
	try {
		rawBody = await request.json();
	} catch {
		return json({ success: false, message: 'Body JSON tidak valid.' }, { status: 400 });
	}

	const parsed = masterBulkDeleteSchema.safeParse(rawBody);
	if (!parsed.success) {
		return json(
			{
				success: false,
				message: parsed.error.issues[0]?.message ?? 'Payload bulk delete master data tidak valid.'
			},
			{ status: 400 }
		);
	}

	const uniqueIds = dedupeIds(parsed.data.ids);
	const actorUsername = locals.adminSession.username;

	try {
		const entityTypeMap = {
			'tech-stack': 'TECH_STACK',
			'post-category': 'POST_CATEGORY',
			'project-category': 'PROJECT_CATEGORY'
		} as const;

		const deleteHandlerMap = {
			'tech-stack': () => techStackService.deleteTechStacksBulk(uniqueIds, actorUsername),
			'post-category': () => postCategoryService.deleteCategoriesBulk(uniqueIds, actorUsername),
			'project-category': () =>
				projectCategoryService.deleteCategoriesBulk(uniqueIds, actorUsername)
		};

		const result = await deleteHandlerMap[parsed.data.kind]();
		const entityType = entityTypeMap[parsed.data.kind];

		if (result.deletedItems.length > 0) {
			await auditLogService.recordLogsBatch(
				result.deletedItems.map((deletedItem) => ({
					action: 'DELETE',
					entityType,
					entityId: deletedItem.id,
					lang: 'EN',
					actorId: actorUsername,
					payload: {
						bulk: true,
						kind: parsed.data.kind,
						deletedCount: result.deletedCount,
						label: deletedItem.label,
						...(deletedItem.slug ? { slug: deletedItem.slug } : {})
					}
				}))
			);
		}

		return json({
			success: true,
			deletedCount: result.deletedCount,
			deletedIds: result.deletedItems.map((item) => item.id)
		});
	} catch (errorInstance: unknown) {
		const message =
			errorInstance instanceof Error
				? errorInstance.message
				: 'Gagal menghapus master data secara massal.';
		return json({ success: false, message }, { status: 400 });
	}
};

import type { PageServerLoad } from './$types';
import { fileStorageService, mediaService } from '$lib/container';
import { mediaUsageFilterSchema, type MediaUsageFilter } from '$lib/modules/media';

export const load: PageServerLoad = async ({ url, locals }) => {
	// Sinkronkan file lama yang sudah ada di folder uploads/ bila belum tercatat di media_assets
	const storedImages = await fileStorageService.inspectStoredImages();
	await mediaService.syncStoredImages(
		storedImages,
		locals.adminSession?.username ?? 'system-sync'
	);

	const rawUsage = url.searchParams.get('usage')?.toUpperCase();
	const parsedUsage = rawUsage ? mediaUsageFilterSchema.safeParse(rawUsage) : null;
	const currentUsage: MediaUsageFilter = parsedUsage?.success ? parsedUsage.data : 'ALL';
	const searchQuery = url.searchParams.get('q') ?? '';

	const allAssetsWithUsage = await mediaService.listActiveMediaWithUsage({
		search: searchQuery || undefined
	});

	const filteredAssets =
		currentUsage === 'ALL'
			? allAssetsWithUsage
			: await mediaService.listActiveMediaWithUsage({
					search: searchQuery || undefined,
					usage: currentUsage
				});

	const usageCounts = {
		all: allAssetsWithUsage.length,
		project: allAssetsWithUsage.filter((assetItem) =>
			assetItem.usages.some((usageRef) => usageRef.entityType === 'PROJECT')
		).length,
		service: allAssetsWithUsage.filter((assetItem) =>
			assetItem.usages.some((usageRef) => usageRef.entityType === 'SERVICE')
		).length,
		blog: allAssetsWithUsage.filter((assetItem) =>
			assetItem.usages.some((usageRef) => usageRef.entityType === 'POST')
		).length,
		unused: allAssetsWithUsage.filter((assetItem) => assetItem.usageCount === 0).length
	};

	const totalSizeBytes = allAssetsWithUsage.reduce(
		(totalBytes, assetItem) => totalBytes + assetItem.sizeBytes,
		0
	);

	return {
		assets: filteredAssets,
		currentUsage,
		searchQuery,
		usageCounts,
		totalSizeBytes
	};
};

import { prisma } from '$lib/db';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	const startTimestamp = performance.now();
	try {
		await prisma.$queryRaw`SELECT 1`;
		const databaseLatencyInMilliseconds = Math.round(performance.now() - startTimestamp);
		const memoryUsageStatistics = process.memoryUsage();

		return json({
			status: 'healthy',
			timestamp: new Date().toISOString(),
			databaseLatencyMs: databaseLatencyInMilliseconds,
			memory: {
				rssInMegabytes: Math.round(memoryUsageStatistics.rss / 1024 / 1024),
				heapUsedInMegabytes: Math.round(memoryUsageStatistics.heapUsed / 1024 / 1024),
				heapTotalInMegabytes: Math.round(memoryUsageStatistics.heapTotal / 1024 / 1024)
			}
		});
	} catch (errorInstance: unknown) {
		const errorMessage =
			errorInstance instanceof Error ? errorInstance.message : 'Database connection failed';

		return json(
			{
				status: 'unhealthy',
				timestamp: new Date().toISOString(),
				error: errorMessage
			},
			{ status: 503 }
		);
	}
};

import process from 'node:process';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

export * from '@prisma/client';

const databaseUrl =
	process.env.DATABASE_URL ?? 'postgresql://postgres:nightwitch96@localhost:5433/rizzzdev_porto';

declare global {
	var globalPrismaInstance: PrismaClient | undefined;
}

function createPrismaClient(): PrismaClient {
	const postgresAdapter = new PrismaPg({ connectionString: databaseUrl });
	return new PrismaClient({ adapter: postgresAdapter });
}

export const prisma: PrismaClient = globalThis.globalPrismaInstance ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
	globalThis.globalPrismaInstance = prisma;
}

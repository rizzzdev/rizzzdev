import { prisma } from '$lib/db';
import type {
	AuthenticationPort,
	AdminAccountRecord,
	AdminSessionRecord
} from '$lib/modules/authentication';

export class PrismaAuthenticationAdapter implements AuthenticationPort {
	async findAccountByUsername(username: string): Promise<AdminAccountRecord | null> {
		const foundUser = await prisma.user.findFirst({
			where: {
				username: {
					equals: username,
					mode: 'insensitive'
				},
				deletedAt: null
			}
		});

		if (!foundUser) {
			return null;
		}

		return {
			id: foundUser.id,
			username: foundUser.username,
			passwordHash: foundUser.passwordHash,
			role: foundUser.role,
			createdAt: foundUser.createdAt,
			updatedAt: foundUser.updatedAt,
			deletedAt: foundUser.deletedAt
		};
	}

	async findAccountById(userId: string): Promise<AdminAccountRecord | null> {
		const foundUser = await prisma.user.findFirst({
			where: {
				id: userId,
				deletedAt: null
			}
		});

		if (!foundUser) {
			return null;
		}

		return {
			id: foundUser.id,
			username: foundUser.username,
			passwordHash: foundUser.passwordHash,
			role: foundUser.role,
			createdAt: foundUser.createdAt,
			updatedAt: foundUser.updatedAt,
			deletedAt: foundUser.deletedAt
		};
	}

	async createSession(
		sessionInput: Omit<AdminSessionRecord, 'id' | 'createdAt' | 'revokedAt'>
	): Promise<AdminSessionRecord> {
		const createdSession = await prisma.session.create({
			data: {
				userId: sessionInput.userId,
				tokenHash: sessionInput.tokenHash,
				userAgent: sessionInput.userAgent,
				ipAddress: sessionInput.ipAddress,
				expiresAt: sessionInput.expiresAt
			}
		});

		return {
			id: createdSession.id,
			userId: createdSession.userId,
			tokenHash: createdSession.tokenHash,
			userAgent: createdSession.userAgent,
			ipAddress: createdSession.ipAddress,
			expiresAt: createdSession.expiresAt,
			revokedAt: createdSession.revokedAt,
			createdAt: createdSession.createdAt
		};
	}

	async findSessionByTokenHash(tokenHash: string): Promise<AdminSessionRecord | null> {
		const foundSession = await prisma.session.findUnique({
			where: {
				tokenHash
			}
		});

		if (!foundSession) {
			return null;
		}

		return {
			id: foundSession.id,
			userId: foundSession.userId,
			tokenHash: foundSession.tokenHash,
			userAgent: foundSession.userAgent,
			ipAddress: foundSession.ipAddress,
			expiresAt: foundSession.expiresAt,
			revokedAt: foundSession.revokedAt,
			createdAt: foundSession.createdAt
		};
	}

	async revokeSessionById(sessionId: string): Promise<void> {
		await prisma.session.update({
			where: { id: sessionId },
			data: {
				revokedAt: new Date()
			}
		});
	}
}

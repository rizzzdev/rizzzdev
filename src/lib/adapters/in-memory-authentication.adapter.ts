import bcrypt from 'bcrypt';
import type {
	AuthenticationPort,
	AdminAccountRecord,
	AdminSessionRecord
} from '$lib/modules/authentication';

export class InMemoryAuthenticationAdapter implements AuthenticationPort {
	private readonly accountRecords: AdminAccountRecord[] = [
		{
			id: 'user-seed-admin-01',
			username: 'admin',
			passwordHash: bcrypt.hashSync('admin123', 10),
			role: 'ADMIN',
			createdAt: new Date('2026-01-01T00:00:00.000Z'),
			updatedAt: new Date('2026-01-01T00:00:00.000Z'),
			deletedAt: null
		}
	];

	private readonly sessionRecords: Map<string, AdminSessionRecord> = new Map();

	async findAccountByUsername(username: string): Promise<AdminAccountRecord | null> {
		const foundAccount = this.accountRecords.find(
			(accountRecord) =>
				accountRecord.username.toLowerCase() === username.toLowerCase() &&
				accountRecord.deletedAt === null
		);
		return foundAccount ?? null;
	}

	async findAccountById(userId: string): Promise<AdminAccountRecord | null> {
		const foundAccount = this.accountRecords.find(
			(accountRecord) => accountRecord.id === userId && accountRecord.deletedAt === null
		);
		return foundAccount ?? null;
	}

	async createSession(
		recordInput: Omit<AdminSessionRecord, 'id' | 'createdAt' | 'revokedAt'>
	): Promise<AdminSessionRecord> {
		const generatedSessionId = `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
		const createdSessionRecord: AdminSessionRecord = {
			id: generatedSessionId,
			userId: recordInput.userId,
			tokenHash: recordInput.tokenHash,
			userAgent: recordInput.userAgent,
			ipAddress: recordInput.ipAddress,
			expiresAt: recordInput.expiresAt,
			revokedAt: null,
			createdAt: new Date()
		};

		this.sessionRecords.set(recordInput.tokenHash, createdSessionRecord);
		return createdSessionRecord;
	}

	async findSessionByTokenHash(tokenHash: string): Promise<AdminSessionRecord | null> {
		const foundSession = this.sessionRecords.get(tokenHash);
		return foundSession ?? null;
	}

	async revokeSessionById(sessionId: string): Promise<void> {
		for (const [tokenHash, sessionRecord] of this.sessionRecords.entries()) {
			if (sessionRecord.id === sessionId) {
				this.sessionRecords.set(tokenHash, {
					...sessionRecord,
					revokedAt: new Date()
				});
				break;
			}
		}
	}
}

import type { AdminAccountRecord, AdminSessionRecord } from './types';

export interface AuthenticationPort {
	findAccountByUsername(username: string): Promise<AdminAccountRecord | null>;
	findAccountById(userId: string): Promise<AdminAccountRecord | null>;
	createSession(
		record: Omit<AdminSessionRecord, 'id' | 'createdAt' | 'revokedAt'>
	): Promise<AdminSessionRecord>;
	findSessionByTokenHash(tokenHash: string): Promise<AdminSessionRecord | null>;
	revokeSessionById(sessionId: string): Promise<void>;
}

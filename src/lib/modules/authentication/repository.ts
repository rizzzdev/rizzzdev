import type { AuthenticationPort } from './port';
import type { AdminAccountRecord, AdminSessionRecord } from './types';

export class AuthenticationRepository {
	constructor(private readonly authenticationAdapter: AuthenticationPort) {}

	findAccountByUsername(username: string): Promise<AdminAccountRecord | null> {
		return this.authenticationAdapter.findAccountByUsername(username);
	}

	findAccountById(userId: string): Promise<AdminAccountRecord | null> {
		return this.authenticationAdapter.findAccountById(userId);
	}

	createSession(
		record: Omit<AdminSessionRecord, 'id' | 'createdAt' | 'revokedAt'>
	): Promise<AdminSessionRecord> {
		return this.authenticationAdapter.createSession(record);
	}

	findSessionByTokenHash(tokenHash: string): Promise<AdminSessionRecord | null> {
		return this.authenticationAdapter.findSessionByTokenHash(tokenHash);
	}

	revokeSessionById(sessionId: string): Promise<void> {
		return this.authenticationAdapter.revokeSessionById(sessionId);
	}
}

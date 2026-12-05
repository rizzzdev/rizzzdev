import bcrypt from 'bcrypt';
import { randomBytes, createHash } from 'node:crypto';
import type { AuthenticationRepository } from './repository';
import type { LoginCredentialsInput, LoginRequestContext } from './dto';
import type { AuthenticatedAdminSession } from './types';

const SESSION_DURATION_MS = 1000 * 60 * 60 * 12;
const GENERIC_LOGIN_FAILURE_MESSAGE = 'Username atau password salah';

export interface LoginOutcome {
	sessionToken: string;
	session: AuthenticatedAdminSession;
	expiresAt: Date;
}

export class AuthenticationService {
	constructor(private readonly authenticationRepository: AuthenticationRepository) {}

	async loginWithCredentials(
		credentials: LoginCredentialsInput,
		requestContext: LoginRequestContext
	): Promise<LoginOutcome> {
		const account = await this.authenticationRepository.findAccountByUsername(credentials.username);
		if (!account || account.deletedAt) {
			throw new Error(GENERIC_LOGIN_FAILURE_MESSAGE);
		}

		const passwordMatches = await bcrypt.compare(credentials.password, account.passwordHash);
		if (!passwordMatches) {
			throw new Error(GENERIC_LOGIN_FAILURE_MESSAGE);
		}

		const rawSessionToken = randomBytes(32).toString('hex');
		const tokenHash = hashSessionToken(rawSessionToken);
		const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

		const createdSession = await this.authenticationRepository.createSession({
			userId: account.id,
			tokenHash,
			userAgent: requestContext.userAgent,
			ipAddress: requestContext.ipAddress,
			expiresAt
		});

		return {
			sessionToken: rawSessionToken,
			expiresAt,
			session: {
				sessionId: createdSession.id,
				userId: account.id,
				username: account.username
			}
		};
	}

	async resolveSessionFromToken(
		rawSessionToken: string
	): Promise<AuthenticatedAdminSession | null> {
		const tokenHash = hashSessionToken(rawSessionToken);
		const sessionRecord = await this.authenticationRepository.findSessionByTokenHash(tokenHash);
		if (!sessionRecord || sessionRecord.revokedAt || sessionRecord.expiresAt < new Date()) {
			return null;
		}

		const account = await this.authenticationRepository.findAccountById(sessionRecord.userId);
		if (!account || account.deletedAt) {
			return null;
		}

		return {
			sessionId: sessionRecord.id,
			userId: sessionRecord.userId,
			username: account.username
		};
	}

	async logout(sessionId: string): Promise<void> {
		await this.authenticationRepository.revokeSessionById(sessionId);
	}
}

function hashSessionToken(rawSessionToken: string): string {
	return createHash('sha256').update(rawSessionToken).digest('hex');
}

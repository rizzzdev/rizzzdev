export interface AdminAccountRecord {
	id: string;
	username: string;
	passwordHash: string;
	role: 'ADMIN';
	createdAt: Date;
	updatedAt: Date;
	deletedAt: Date | null;
}

export interface AdminSessionRecord {
	id: string;
	userId: string;
	tokenHash: string;
	userAgent: string;
	ipAddress: string;
	expiresAt: Date;
	revokedAt: Date | null;
	createdAt: Date;
}

export interface AuthenticatedAdminSession {
	sessionId: string;
	username: string;
	userId: string;
}

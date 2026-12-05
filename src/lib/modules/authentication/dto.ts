export interface LoginCredentialsInput {
	username: string;
	password: string;
}

export interface LoginRequestContext {
	userAgent: string;
	ipAddress: string;
}

import type { CachePort } from './noop-cache.adapter';

interface MemoryCacheEntry<T> {
	value: T;
	expiresAt: number | null;
}

export class RedisCacheAdapter implements CachePort {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	private redisClient: any = null;
	private memoryCache: Map<string, MemoryCacheEntry<unknown>> = new Map();
	private isRedisConnected = false;

	constructor(redisConnectionString?: string) {
		const targetUrl = redisConnectionString ?? process.env.REDIS_URL ?? 'redis://localhost:6380';

		try {
			// Bun 1.4+ native Redis Client
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const bunGlobal = globalThis as any;
			if (bunGlobal.Bun && typeof bunGlobal.Bun.RedisClient === 'function') {
				this.redisClient = new bunGlobal.Bun.RedisClient(targetUrl);
				this.isRedisConnected = true;
			}
		} catch (connectionError: unknown) {
			console.warn('Gagal menghubungkan Redis, menggunakan in-memory fallback:', connectionError);
			this.isRedisConnected = false;
		}
	}

	async get<T>(cacheKey: string): Promise<T | null> {
		if (this.isRedisConnected && this.redisClient) {
			try {
				const serializedValue = await this.redisClient.get(cacheKey);
				if (!serializedValue) {
					return null;
				}
				return JSON.parse(serializedValue) as T;
			} catch (redisError: unknown) {
				console.warn(`Redis get error for key ${cacheKey}:`, redisError);
			}
		}

		const memoryEntry = this.memoryCache.get(cacheKey);
		if (!memoryEntry) {
			return null;
		}

		if (memoryEntry.expiresAt && memoryEntry.expiresAt < Date.now()) {
			this.memoryCache.delete(cacheKey);
			return null;
		}

		return memoryEntry.value as T;
	}

	async set<T>(cacheKey: string, value: T, ttlSeconds?: number): Promise<void> {
		const serializedPayload = JSON.stringify(value);

		if (this.isRedisConnected && this.redisClient) {
			try {
				if (ttlSeconds && ttlSeconds > 0) {
					await this.redisClient.setex(cacheKey, ttlSeconds, serializedPayload);
				} else {
					await this.redisClient.set(cacheKey, serializedPayload);
				}
				return;
			} catch (redisError: unknown) {
				console.warn(`Redis set error for key ${cacheKey}:`, redisError);
			}
		}

		const expirationTimestamp =
			ttlSeconds && ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null;
		this.memoryCache.set(cacheKey, {
			value,
			expiresAt: expirationTimestamp
		});
	}

	async delete(cacheKey: string): Promise<void> {
		if (this.isRedisConnected && this.redisClient) {
			try {
				await this.redisClient.del(cacheKey);
			} catch (redisError: unknown) {
				console.warn(`Redis delete error for key ${cacheKey}:`, redisError);
			}
		}

		this.memoryCache.delete(cacheKey);
	}

	async deleteByPattern(keyPattern: string): Promise<void> {
		if (this.isRedisConnected && this.redisClient) {
			try {
				const matchedKeys: string[] = await this.redisClient.keys(keyPattern);
				if (matchedKeys.length > 0) {
					for (const matchedKey of matchedKeys) {
						await this.redisClient.del(matchedKey);
					}
				}
			} catch (redisError: unknown) {
				console.warn(`Redis deleteByPattern error for pattern ${keyPattern}:`, redisError);
			}
		}

		const regexPattern = new RegExp(`^${keyPattern.replace(/\*/g, '.*')}`);
		for (const currentKey of this.memoryCache.keys()) {
			if (regexPattern.test(currentKey)) {
				this.memoryCache.delete(currentKey);
			}
		}
	}
}

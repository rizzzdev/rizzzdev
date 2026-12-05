export interface CachePort {
	get<T>(cacheKey: string): Promise<T | null>;
	set<T>(cacheKey: string, value: T, ttlSeconds?: number): Promise<void>;
	delete(cacheKey: string): Promise<void>;
	deleteByPattern(keyPattern: string): Promise<void>;
}

export class NoopCacheAdapter implements CachePort {
	private readonly cacheStorage: Map<string, unknown> = new Map();

	async get<T>(cacheKey: string): Promise<T | null> {
		const cachedValue = this.cacheStorage.get(cacheKey);
		return (cachedValue as T) ?? null;
	}

	async set<T>(cacheKey: string, value: T): Promise<void> {
		this.cacheStorage.set(cacheKey, value);
	}

	async delete(cacheKey: string): Promise<void> {
		this.cacheStorage.delete(cacheKey);
	}

	async deleteByPattern(keyPattern: string): Promise<void> {
		const regex = new RegExp(`^${keyPattern.replace(/\*/g, '.*')}`);
		for (const storedKey of this.cacheStorage.keys()) {
			if (regex.test(storedKey)) {
				this.cacheStorage.delete(storedKey);
			}
		}
	}
}

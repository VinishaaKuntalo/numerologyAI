import type Redis from "ioredis";

/** Bound Redis reads/writes so a bad REDIS_URL cannot stall serverless handlers indefinitely. */
const REDIS_OP_TIMEOUT_MS = 2500;

let client: Redis | null | undefined;

async function withRedisTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), REDIS_OP_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export async function getRedis(): Promise<Redis | null> {
  const url = process.env.REDIS_URL;
  if (!url) return null;
  if (client !== undefined) return client;

  try {
    const { default: RedisCtor } = await import("ioredis");
    client = new RedisCtor(url, {
      lazyConnect: true,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
      connectTimeout: 4000,
      commandTimeout: REDIS_OP_TIMEOUT_MS,
      retryStrategy(attempts) {
        if (attempts > 2) return null;
        return Math.min(attempts * 150, 800);
      },
    });
  } catch {
    client = null;
  }
  return client;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const r = await getRedis();
    if (!r) return null;
    const raw = await withRedisTimeout(r.get(key), null as string | null);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSeconds: number): Promise<void> {
  try {
    const r = await getRedis();
    if (!r) return;
    await Promise.race([
      r.setex(key, ttlSeconds, JSON.stringify(value)),
      new Promise<void>((resolve) => setTimeout(resolve, REDIS_OP_TIMEOUT_MS)),
    ]);
  } catch {
    // ignore cache write failures — compute path still works
  }
}

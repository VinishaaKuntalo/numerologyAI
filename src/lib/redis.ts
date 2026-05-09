import type Redis from "ioredis";

let client: Redis | null | undefined;

export async function getRedis(): Promise<Redis | null> {
  const url = process.env.REDIS_URL;
  if (!url) return null;
  if (client !== undefined) return client;

  try {
    const { default: RedisCtor } = await import("ioredis");
    client = new RedisCtor(url, { maxRetriesPerRequest: null });
  } catch {
    client = null;
  }
  return client;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const r = await getRedis();
  if (!r) return null;
  const raw = await r.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSeconds: number): Promise<void> {
  const r = await getRedis();
  if (!r) return;
  await r.setex(key, ttlSeconds, JSON.stringify(value));
}

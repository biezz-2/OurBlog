import { kv } from '@vercel/kv';

export const redis = kv;

export async function getCached<T>(key: string): Promise<T | null> {
    try {
        return await kv.get<T>(key);
    } catch (error) {
        console.warn('Redis Cache Error:', error);
        return null;
    }
}

export async function setCached(key: string, value: any, ttlSeconds: number = 3600) {
    try {
        await kv.set(key, value, { ex: ttlSeconds });
    } catch (error) {
        console.warn('Redis Cache Set Error:', error);
    }
}

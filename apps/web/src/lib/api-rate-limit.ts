import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export async function rateLimit(
  req: NextRequest,
  limit: number = 100,
  window: number = 60
): Promise<boolean> {
  const ip = req.headers.get('x-forwarded-for') || 'unknown';
  const key = `rate-limit:${ip}`;

  try {
    const current = await redis.get<number>(key);

    if (current && current >= limit) {
      return false;
    }

    const newCount = (current || 0) + 1;
    await redis.set(key, newCount, { ex: window });

    return true;
  } catch (error) {
    console.warn('Rate limit check failed:', error);
    return true; // Fail open
  }
}

export function rateLimitResponse() {
  return NextResponse.json(
    { error: 'Too many requests. Please try again later.' },
    { status: 429 }
  );
}

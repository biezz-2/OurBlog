import { NextRequest, NextResponse } from 'next/server'

// Simple in-memory token bucket for rate limiting
// Note: In a serverless environment (Vercel), this memory is ephemeral and per-function instance.
// For robust distributed rate limiting, replace this with Redis (e.g., Upstash).

interface RateLimitConfig {
  limit: number
  windowMs: number
}

const trackers = new Map<string, { count: number; expiry: number }>()

function cleanupTrackers() {
  const now = Date.now()
  for (const [key, value] of trackers.entries()) {
    if (value.expiry < now) {
      trackers.delete(key)
    }
  }
}

// Cleanup every minute
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupTrackers, 60000)
}

export async function rateLimit(ip: string, config: RateLimitConfig = { limit: 10, windowMs: 10000 }) {
  const now = Date.now()
  const record = trackers.get(ip)

  if (!record || record.expiry < now) {
    trackers.set(ip, { count: 1, expiry: now + config.windowMs })
    return { success: true, limit: config.limit, remaining: config.limit - 1, reset: now + config.windowMs }
  }

  if (record.count >= config.limit) {
    return { success: false, limit: config.limit, remaining: 0, reset: record.expiry }
  }

  record.count++
  return { success: true, limit: config.limit, remaining: config.limit - record.count, reset: record.expiry }
}

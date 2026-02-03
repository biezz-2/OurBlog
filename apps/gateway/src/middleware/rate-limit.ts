import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';
import { config } from '../config';
import { logger } from '../logger';

let redisClient: Redis | null = null;

try {
  redisClient = new Redis(config.redis.url);
  redisClient.on('error', (err) => {
    logger.error('Redis connection error:', err);
  });
  redisClient.on('connect', () => {
    logger.info('Redis connected successfully');
  });
} catch (error) {
  logger.warn('Redis not available, falling back to memory store', { error });
}

// Public rate limiter - 100 requests per minute
export const publicRateLimiter = rateLimit({
  windowMs: config.rateLimit.public.windowMs,
  max: config.rateLimit.public.max,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  store: redisClient
    ? new RedisStore({
        // @ts-ignore - rate-limit-redis types issue
        sendCommand: (...args: string[]) => redisClient!.call(...args),
        prefix: 'ratelimit:public:',
      })
    : undefined,
  handler: (req: Request, res: Response) => {
    logger.warn('Rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      type: 'public',
    });
    res.status(429).json({
      error: 'Too many requests',
      message: 'Please slow down and try again later.',
      retryAfter: Math.ceil(config.rateLimit.public.windowMs / 1000),
    });
  },
});

// Authenticated rate limiter - 1000 requests per minute
export const authenticatedRateLimiter = rateLimit({
  windowMs: config.rateLimit.authenticated.windowMs,
  max: config.rateLimit.authenticated.max,
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    // Use user ID from auth token if available
    const userId = (req as any).user?.id;
    return userId ? `user:${userId}` : req.ip || 'unknown';
  },
  store: redisClient
    ? new RedisStore({
        // @ts-ignore
        sendCommand: (...args: string[]) => redisClient!.call(...args),
        prefix: 'ratelimit:auth:',
      })
    : undefined,
  handler: (req: Request, res: Response) => {
    logger.warn('Rate limit exceeded', {
      ip: req.ip,
      user: (req as any).user?.id,
      path: req.path,
      type: 'authenticated',
    });
    res.status(429).json({
      error: 'Too many requests',
      message: 'You have exceeded the rate limit.',
      retryAfter: Math.ceil(config.rateLimit.authenticated.windowMs / 1000),
    });
  },
});

// Middleware to determine which rate limiter to use
export const adaptiveRateLimiter = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Check if request has authentication
  const hasAuth =
    req.headers.authorization || req.headers['x-api-key'] || (req as any).user;

  if (hasAuth) {
    return authenticatedRateLimiter(req, res, next);
  } else {
    return publicRateLimiter(req, res, next);
  }
};

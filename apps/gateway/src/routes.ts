import { Router } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { config } from './config';
import { logger } from './logger';

const router = Router();

// Proxy configuration options
const proxyOptions = {
  changeOrigin: true,
  logLevel: 'silent' as const,
  onProxyReq: (proxyReq: any, req: any, res: any) => {
    // Forward request ID
    if (req.requestId) {
      proxyReq.setHeader('X-Request-ID', req.requestId);
    }
    // Forward original IP
    if (req.ip) {
      proxyReq.setHeader('X-Forwarded-For', req.ip);
    }
  },
  onError: (err: Error, req: any, res: any) => {
    logger.error('Proxy error', {
      requestId: req.requestId,
      error: err.message,
      path: req.path,
    });
    res.status(502).json({
      error: 'Bad Gateway',
      message: 'The upstream service is unavailable',
      requestId: req.requestId,
    });
  },
};

// CMS Service - Posts, Pages, Media
router.use(
  '/api/v1/posts',
  createProxyMiddleware({
    ...proxyOptions,
    target: config.services.cms,
    pathRewrite: { '^/api/v1/posts': '/api/posts' },
  })
);

router.use(
  '/api/v1/pages',
  createProxyMiddleware({
    ...proxyOptions,
    target: config.services.cms,
    pathRewrite: { '^/api/v1/pages': '/api/pages' },
  })
);

router.use(
  '/api/v1/media',
  createProxyMiddleware({
    ...proxyOptions,
    target: config.services.cms,
    pathRewrite: { '^/api/v1/media': '/api/media' },
  })
);

// Auth Service
router.use(
  '/api/v1/auth',
  createProxyMiddleware({
    ...proxyOptions,
    target: config.services.auth,
    pathRewrite: { '^/api/v1/auth': '/api/auth' },
  })
);

// Comments Service
router.use(
  '/api/v1/comments',
  createProxyMiddleware({
    ...proxyOptions,
    target: config.services.comments,
    pathRewrite: { '^/api/v1/comments': '/api/comments' },
  })
);

// Search Service
router.use(
  '/api/v1/search',
  createProxyMiddleware({
    ...proxyOptions,
    target: config.services.search,
    pathRewrite: { '^/api/v1/search': '/api/search' },
  })
);

// Queue Service
router.use(
  '/api/v1/jobs',
  createProxyMiddleware({
    ...proxyOptions,
    target: config.services.queue,
    pathRewrite: { '^/api/v1/jobs': '/api/jobs' },
  })
);

// Admin Service
router.use(
  '/api/v1/admin',
  createProxyMiddleware({
    ...proxyOptions,
    target: config.services.admin,
    pathRewrite: { '^/api/v1/admin': '/api/admin' },
  })
);

export default router;

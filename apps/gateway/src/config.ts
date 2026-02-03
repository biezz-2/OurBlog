export interface GatewayConfig {
  port: number;
  nodeEnv: string;
  redis: {
    url: string;
    host: string;
    port: number;
  };
  services: {
    cms: string;
    auth: string;
    comments: string;
    search: string;
    queue: string;
    admin: string;
  };
  cors: {
    origins: string[];
  };
  rateLimit: {
    public: {
      windowMs: number;
      max: number;
    };
    authenticated: {
      windowMs: number;
      max: number;
    };
  };
}

function loadConfig(): GatewayConfig {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  const redisUrlParsed = new URL(redisUrl);

  return {
    port: parseInt(process.env.GATEWAY_PORT || '8080', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    redis: {
      url: redisUrl,
      host: redisUrlParsed.hostname,
      port: parseInt(redisUrlParsed.port || '6379', 10),
    },
    services: {
      cms: process.env.CMS_SERVICE_URL || 'http://localhost:3002',
      auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3003',
      comments: process.env.COMMENTS_SERVICE_URL || 'http://localhost:8000',
      search: process.env.SEARCH_SERVICE_URL || 'http://localhost:3004',
      queue: process.env.QUEUE_SERVICE_URL || 'http://localhost:3005',
      admin: process.env.ADMIN_SERVICE_URL || 'http://localhost:8000',
    },
    cors: {
      origins:
        process.env.CORS_ORIGINS?.split(',') || [
          'http://localhost:3000',
          'http://localhost:3001',
        ],
    },
    rateLimit: {
      public: {
        windowMs: 60 * 1000, // 1 minute
        max: 100,
      },
      authenticated: {
        windowMs: 60 * 1000, // 1 minute
        max: 1000,
      },
    },
  };
}

export const config = loadConfig();

# API Gateway

Central API Gateway for BlogSpace microservices platform.

## Features

- **Routing**: Intelligent request routing to microservices
  - `/api/v1/posts` → CMS Service
  - `/api/v1/auth` → Auth Service
  - `/api/v1/comments` → Comments Service
  - `/api/v1/search` → SEO Service
  - `/api/v1/admin` → Admin Service

- **Security**
  - Helmet.js security headers (CSP, HSTS, X-Frame-Options)
  - CORS whitelist configuration
  - DDoS protection via rate limiting

- **Rate Limiting** (Redis-backed)
  - Public: 100 requests/minute
  - Authenticated: 1000 requests/minute

- **Monitoring**
  - Prometheus metrics at `/metrics`
  - Health check at `/health`
  - Request logging with UUID tracking

- **Performance**
  - Gzip/Brotli compression
  - Redis caching layer
  - Connection pooling

## Getting Started

### Prerequisites

- Node.js 20+
- Redis
- Docker (optional)

### Installation

```bash
npm install
```

### Configuration

Copy `.env.example` to `.env` and configure:

```env
GATEWAY_PORT=8080
REDIS_URL=redis://localhost:6379
CMS_SERVICE_URL=http://localhost:8000
# ... other service URLs
```

### Development

```bash
npm run dev
```

### Production

```bash
npm run build
npm start
```

### Docker

```bash
docker build -t gateway .
docker run -p 8080:8080 gateway
```

## Endpoints

### Health Check
```
GET /health
```

### Metrics
```
GET /metrics
```

## Architecture

```
Client Request
    ↓
API Gateway (:8080)
    ├── Security Middleware (Helmet, CORS)
    ├── Request Logger (Winston)
    ├── Rate Limiter (Redis)
    ├── Metrics (Prometheus)
    └── Proxy Routes
        ├── /api/v1/posts → CMS Service
        ├── /api/v1/auth → Auth Service
        ├── /api/v1/comments → Comments Service
        ├── /api/v1/search → SEO Service
        └── /api/v1/admin → Admin Service
```

## Monitoring

- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3002 (admin/admin)

## Logs

Logs are written to:
- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only

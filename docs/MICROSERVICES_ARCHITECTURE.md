# BlogSpace Microservices Architecture

## 🏗️ System Overview

BlogSpace is a modern blogging platform built using microservices architecture. The system consists of multiple independent services communicating through an API Gateway.

```mermaid
graph TB
    Client[Next.js Frontend]
    Gateway[API Gateway :3001]
    Auth[Auth Service :3003]
    Content[Content Service :3002]
    Search[Search Service :3004]
    Queue[Queue Service BullMQ]
    
    DB[(PostgreSQL)]
    Redis[(Redis)]
    Storage[(S3/R2)]
    SearchEngine[(Meilisearch)]
    
    Client --> Gateway
    Gateway --> Auth
    Gateway --> Content
    Gateway --> Search
    
    Auth --> DB
    Content --> DB
    Content --> Queue
    Queue --> Redis
    Search --> SearchEngine
    Content --> Storage
```

## 📦 Services

### 1. API Gateway (:3001)
**Tech Stack:** Express, http-proxy-middleware, Winston, Helmet

**Responsibilities:**
- Route requests to appropriate microservices
- Rate limiting and request throttling
- Request logging and monitoring
- CORS and security headers
- Load balancing (future)

**Key Routes:**
- `/api/content/*` → Content Service
- `/api/auth/*` → Auth Service
- `/api/search/*` → Search Service

**Features:**
- ✅ Express-based proxy
- ✅ Rate limiting (100 req/15min)
- ✅ Compression & CORS
- ✅ Request logging with Winston
- ✅ Error handling

---

### 2. Content Service (:3002)
**Tech Stack:** Fastify, Prisma, PostgreSQL

**Responsibilities:**
- Blog post CRUD operations
- Multi-tenant data isolation
- Comment management
- Category and tag management
- Media management

**Key Endpoints:**
- `GET /api/posts` - List posts (tenant-isolated)
- `POST /api/posts` - Create post
- `GET /api/posts/:id` - Get single post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

**Features:**
- ✅ Tenant isolation via `withTenant()` helper
- ✅ Prisma ORM with PostgreSQL
- ✅ REST API with Fastify
- ⏳ Pagination and filtering
- ⏳ Revision history

---

### 3. Auth Service (:3003)
**Tech Stack:** Express, JWT, bcryptjs

**Responsibilities:**
- User registration and login
- JWT token generation and validation
- Password hashing
- Session management

**Key Endpoints:**
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `GET /api/me` - Get current user (protected)

**Features:**
- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Input validation
- ✅ Token verification middleware
- ⏳ OAuth integration (Clerk/NextAuth)
- ⏳ Refresh token rotation

---

### 4. Search Service (:3004)
**Tech Stack:** Fastify, Meilisearch/Algolia

**Responsibilities:**
- Full-text search across posts
- Search indexing
- Autocomplete suggestions
- Faceted search

**Status:** 🔜 Planned

---

### 5. Queue Service
**Tech Stack:** BullMQ, Redis

**Responsibilities:**
- Background job processing
- Email notifications
- Search index updates
- Scheduled posts
- Analytics aggregation

**Status:** 🔜 Planned

---

## 🗄️ Database Schema

**Primary Database:** PostgreSQL (via Prisma)

**Key Models:**
- `User` - Global users (synced from Clerk)
- `Organization` - Multi-tenant blogs
- `Member` - Organization membership with roles
- `Post` - Blog posts (tenant-isolated)
- `Comment` - Post comments
- `Category` & `Tag` - Taxonomy
- `Media` - File storage metadata
- `Subscription` - Stripe billing
- `Usage` - Resource tracking

**Tenant Isolation:**
All tenant-scoped queries automatically inject `orgId` via Prisma middleware (`withTenant` helper).

---

## 🔐 Authentication Flow

```mermaid
sequenceDiagram
    User->>Frontend: Login
    Frontend->>Gateway: POST /api/auth/login
    Gateway->>Auth Service: Forward request
    Auth Service->>Database: Verify credentials
    Database-->>Auth Service: User data
    Auth Service->>Auth Service: Generate JWT
    Auth Service-->>Gateway: Return token
    Gateway-->>Frontend: Return token
    Frontend->>Frontend: Store token
    Frontend->>Gateway: API request + Bearer token
    Gateway->>Auth Service: Verify token
    Auth Service-->>Gateway: Valid user
    Gateway->>Content Service: Forward with user context
```

---

## 🚀 Running the Services

### Prerequisites
- Node.js 20+
- PostgreSQL
- Redis (optional for rate limiting)

### Development

```bash
# Install dependencies
npm install

# Run all services concurrently
npm run dev

# Or individually:
cd apps/gateway && npm run dev        # Port 3001
cd apps/content-service && npm run dev # Port 3002
cd apps/auth-service && npm run dev    # Port 3003
cd apps/web && npm run dev             # Port 3000
```

### Environment Variables

Each service requires a `.env` file. Copy from `.env.example`:

```bash
cp apps/gateway/.env.example apps/gateway/.env
cp apps/content-service/.env.example apps/content-service/.env
cp apps/auth-service/.env.example apps/auth-service/.env
```

---

## 📝 API Documentation

### Gateway Health Check
```bash
curl http://localhost:3001/health
```

### Auth - Register
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","name":"John Doe"}'
```

### Auth - Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### Content - List Posts
```bash
curl http://localhost:3001/api/content/posts \
  -H "x-org-id: org_123"
```

### Content - Create Post
```bash
curl -X POST http://localhost:3001/api/content/posts \
  -H "Content-Type: application/json" \
  -H "x-org-id: org_123" \
  -d '{"title":"My Post","slug":"my-post","content":{},"authorId":1}'
```

---

## 🔧 Tech Stack Summary

| Service | Framework | Database | Cache | Auth |
|---------|-----------|----------|-------|------|
| Gateway | Express | - | - | - |
| Content | Fastify | PostgreSQL+Prisma | - | - |
| Auth | Express | PostgreSQL+Prisma | - | JWT |
| Search | Fastify | - | - | Meilisearch |
| Frontend | Next.js 14 | - | Redis (KV) | NextAuth |

---

## 🎯 Next Steps

- [ ] Implement Search Service with Meilisearch
- [ ] Add Queue Service with BullMQ
- [ ] Integrate NextAuth in Frontend
- [ ] Add WebSocket support (Socket.io)
- [ ] Implement file upload to S3/R2
- [ ] Add monitoring (Prometheus/Grafana)
- [ ] Docker Compose for local dev
- [ ] API rate limiting with Redis
- [ ] Add unit and integration tests

---

## 📂 Project Structure

```
apps/
├── gateway/           # API Gateway (Express)
├── auth-service/      # Authentication (JWT)
├── content-service/   # Content Management (Prisma)
├── search-service/    # 🔜 Full-text Search
├── web/              # Next.js Frontend
└── api/              # 📦 Legacy Laravel API

packages/
├── db/               # Shared Prisma Client
├── ui/               # Shared UI Components
└── config/           # Shared Configs
```

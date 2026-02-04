# 🏗 System Architecture Deep Dive

This document provides a comprehensive technical overview of the SaaS Blog Platform. It is designed to give developers a "vivid" understanding of the internal workings, data flows, and design decisions.

---

## 🧭 High-Level Overview

The platform is designed as a **Hybrid Monolith-Microservices** system.

- **Frontend**: Next.js 16 (App Router) serves as the unified UI.
- **Backend (Core)**: Laravel 12 acts as the "Brain", handling complex business logic, admin panels (Filament), and integrations.
- **Microservices**: Specialized Node.js services handle high-throughput or specific functional domains (Auth, Content IO).
- **Gateway**: A central Express.js API Gateway unifies these services under a single API surface.

```mermaid
graph TD
    subgraph "Client Layer"
        Browser[User Browser]
    end

    subgraph "Access Layer"
        Gateway[API Gateway :8080]
        CDN[Vercel Edge]
    end

    subgraph "Service Layer"
        Auth[🔐 Auth Service :3003]
        Content[📝 Content Service :3002]
        Laravel[🧠 Laravel Core :8000]
        Search[🔍 Search Service :3004]
    end

    subgraph "Persistence Layer"
        DB[(PostgreSQL\nSchema: @repo/db)]
        Redis[(Redis Cache & Queue)]
    end

    Browser -->|/api/*| Gateway
    Browser -->|Static/SSR| CDN
    
    Gateway -->|/api/auth| Auth
    Gateway -->|/api/posts| Content
    Gateway -->|/api/search| Search
    Gateway -->|Fallback| Laravel

    Auth --> DB
    Content --> DB
    Laravel --> DB
    Search --> DB
    
    Laravel -->|Jobs| Redis
    Auth -->|Events| Redis
```

---

## 🔬 Service Deep Dive

### 1. API Gateway (`apps/gateway`)

The entry point for all backend traffic. Use **Express.js**.

- **Role**: Routing, Rate Limiting, Security Headers.
- **Key Tech**: `express-rate-limit` (Redis backed), `helmet`, `http-proxy-middleware`.
- **Configuration**:
  - Currently configured to proxy traffic to internal services.
  - **Note**: In the current Docker setup, it defaults upstream URLs to `host.docker.internal:8000`, intended for hybrid local development where the Laravel monolith might effectively act as the backend for many routes during early stages.

### 2. Authentication Service (`apps/auth-service`)

A standalone Express service focused on identity.

- **Role**: User Registration, Login, Token Generation (JWT).
- **Implementation**:
  - Uses `bcryptjs` for password hashing.
  - Issues **JWTs** with a 7-day expiration.
  - **Database**: Accesses the shared `User` table directly via Prisma.
- **Ambiguity**: The schema mentions "Synced from Clerk", but the service implements local auth. This suggests a **Hybrid Auth Strategy** where users can sign in via Social (Clerk) or Email/Password (Local).

### 3. Content Service (`apps/content-service`)

A high-performance read/write service for blog posts.

- **Framework**: **Fastify** (chosen for low overhead).
- **Multi-Tenancy**:
  - Strictly enforce `x-org-id` header on requests.
  - Uses `withTenant(orgId)` helper to ensure database queries are scoped to the correct organization.
- **Data Flow**:
  - **Read**: Fetches posts ordered by creation.
  - **Write**: Creates posts with JSON content (TipTap compatible).

### 4. Laravel Core (`apps/api`)

The heavyweight champion of the stack.

- **Role**:
  - **Admin Panel**: Uses **FilamentPHP** for internal tooling / super admin.
  - **Complex Relations**: likely handles Subscription management (Stripe Webhooks), complex analytics aggregation, and background job processing.
  - **Queue Worker**: Processes jobs (emails, image processing) pushed to Redis.

---

## 💾 Data Architecture

### Database Schema (Prisma)

We use a shared schema package (`packages/db`) ensuring all services speak the same data language.

#### Key Models

- **User**: The identity root. Links to `Member` (SaaS roles) and `Follow/Like` interactions.
- **Organization**: The Tenant.
  - Linked to `SiteConfig` (Custom Domains, Branding).
  - Linked to `Subscription` (Stripe status).
- **Post**: The core content unit.
  - Stores content as `Json` (for TipTap structured data) AND `html` (for quick rendering).
  - Polymorphic relationships: Comments, Likes, Analytics.
- **Notification**: Centralized notification system with JSON payload (`data` field) for flexibility.

### Multi-Tenancy Strategy

- **Row-Level Security (simulated)**: Services must filter by `orgId`.
- **Domain Mapping**: `SiteConfig` table maps `customDomain` -> `orgId`. Middleware in Next.js will resolve the domain to the Org ID before fetching content.

---

## 🚀 Infrastructure & DevOps

### Docker Composition

The `docker-compose.yml` orchestrates the support infrastructure:

- **Postgres (5432)**: Main Datastore.
- **Redis (6379)**: Cache & Queue Broker.
- **Prometheus (9090) & Grafana (3002)**: Monitoring stack.
- **Gateway (8080)**: Exposed entry point.

### Port Map

| Service | Port | Description |
| :--- | :--- | :--- |
| **Frontend** | 3000 | Next.js Web App |
| **Gateway** | 8080 | Main API Entry |
| **Laravel** | 8000 | Core Backend API |
| **Auth** | 3003 | Auth Microservice |
| **Content** | 3002 | Content Microservice |
| **Search** | 3004 | Search Microservice |

---

## 🔄 Critical Workflows

### 1. User Signup Flow

1. User posts to `/api/gw/auth/register`.
2. Gateway proxies to `Auth Service` (:3003).
3. Auth Service hashes password, writes to `User` table.
4. Returns JWT.

### 2. Creating a Post (Tenant Context)

1. Frontend sends POST to `/api/gw/posts`.
2. Headers: `Authorization: Bearer <token>`, `x-org-id: <org_123>`.
3. Gateway validates token (optional: rate limits).
4. Proxies to `Content Service` (:3002).
5. Service calls `db.post.create`, explicitly setting `orgId`.

### 3. Custom Domain Visit

1. User visits `blog.example.com`.
2. Next.js Middleware intercepts request.
3. Queries `SiteConfig` via caching layer (Redis) to find `orgId` for `blog.example.com`.
4. Rewrites request to `src/app/sites/[orgId]/page.tsx`.
5. Page component fetches data using the resolved `orgId`.


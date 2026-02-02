---
description: Containerize the SaaS application for production deployment
---

Dockerization Workflow

Goal: Containerize the SaaS application for production deployment

Steps:
1. Analyze codebase to detect Node.js version and dependencies
2. Create optimized Dockerfile with multi-stage build (node_modules caching)
3. Create .dockerignore (exclude node_modules, .git, .env, .next)
4. Create docker-compose.yml with PostgreSQL and Redis services
5. Include health checks and proper environment variable handling
// turbo-all

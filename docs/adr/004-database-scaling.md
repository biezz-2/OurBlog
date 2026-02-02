# 004. Database Scaling & Migration

Date: 2026-02-01
Status: Accepted

## Context

The application is read-heavy (blogs) but needs relational integrity for tenant management. We need to support schema changes without downtime.

## Decision

1. **Prisma**: For type-safe ORM.
2. **Connection Pooling**: Required for serverless deployment (Vercel).
3. **Expand and Contract**: Migration strategy for zero-downtime updates.

## Consequences

* **Pros**: Type safety; robust migrations; serverless compatibility.
* **Cons**: Prisma runtime overhead (minimal in modern versions); complex migration patterns for breaking changes.

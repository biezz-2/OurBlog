# 002. Multi-Tenancy Isolation

Date: 2026-02-01
Status: Accepted

## Context

The platform must support multiple organizations (tenants) where each tenant has their own data (posts, sites, media) that must strictly be isolated from others.

## Decision

We implemented **Logical Isolation** with **Organization-ID Scoping**.

1. **Identity**: Clerk Organizations provide the `orgId`.
2. **Schema**: All tenant-specific tables (`Post`, `Site`, `Media`) must have an `orgId` column.
3. **Data Access Layer**: A strict DAL (`lib/fetchers.ts`) enforces `where: { orgId }` on all queries.
4. **Routing**: Middleware detects the tenant context via Subdomain (`sub.app.com`) or Custom Domain (`blog.custom.com`) to inject the correct context.

## Consequences

* **Pros**: Simplified infrastructure (single DB); cost-effective; easy to manage cross-tenant analytics if needed.
* **Cons**: Application-level bugs could theoretically leak data (mitigated by strict DAL and tests).

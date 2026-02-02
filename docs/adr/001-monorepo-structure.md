# 001. Monorepo Structure

Date: 2026-02-01
Status: Accepted

## Context

We needed a scalable project structure to support multiple applications (Web, potential implementation of Marketing site, or Admin portal) and shared packages (UI library, Database client, Utilities).

## Decision

We adopted a **Monorepo** structure using **TurboRepo**.

* `apps/web`: The main Next.js SaaS application.
* `packages/ui`: Shared UI components (Shadcn/UI).
* `packages/db`: Shared Prisma client and schema.
* `packages/config`: Shared ESLint/TSConfig settings.

## Consequences

* **Pros**: Shared code is easy to maintain; unified linting/building; atomic commits across app and packages.
* **Cons**: Slightly higher initial setup complexity; CI caching requires careful configuration (Turbo handles this well).

# 003. Authentication Strategy

Date: 2026-02-01
Status: Accepted

## Context

We need a secure, multi-tenant capable authentication system that handles sign-ups, login, and organization switching.

## Decision

We selected **Clerk**.

* Native Multi-tenancy support (Organizations).
* Next.js Middleware integration.
* Pre-built UI components (`<OrganizationSwitcher />`, `<SignIn />`).

## Consequences

* **Pros**: massively reduced dev time; security managed by experts; built-in B2B features.
* **Cons**: Vendor lock-in.

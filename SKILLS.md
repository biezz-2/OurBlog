---
name: code-review-saas
description: Reviews code for SaaS applications focusing on security, multi-tenancy isolation, and performance. Use when reviewing PRs or checking code quality in SaaS projects.
---

# Code Review SaaS Skill

When reviewing code, follow these steps:

## Security Checklist

1. **Multi-tenancy Isolation**: Ensure every database query includes organization_id filter
2. **Authentication**: Verify all API routes check user session
3. **Authorization**: Check role-based access control (RBAC) implementation
4. **Data Exposure**: Ensure no sensitive data (API keys, passwords) in logs or responses
5. **Input Validation**: Validate all inputs with Zod or similar schema validation

## Performance Checklist

1. **N+1 Queries**: Check for Prisma query optimization (include/select)
2. **Bundle Size**: Ensure no unnecessary imports (especially lodash full import)
3. **Async Handling**: Proper error handling in async/await

## SaaS Specific

1. **Stripe Security**: Verify webhook signature validation
2. **Tenant Resolution**: Check subdomain/custom domain resolution logic
3. **Database Migrations**: Ensure migrations are reversible and have rollback plan

## How to provide feedback

- Flag security issues as CRITICAL
- Suggest specific code fixes with examples
- Check for TypeScript strict mode compliance

---

name: security-audit
description: Performs security audit on SaaS codebase. Use before deployment or when adding authentication/payment features
---

# Security Audit Skill

Goal: Identify security vulnerabilities in SaaS application

Instructions:

1. Scan for hardcoded secrets (.env usage, API keys in code)
2. Check CORS configuration (should not allow *)
3. Verify CSRF protection on state-changing operations
4. Check SQL injection vectors (raw queries vs ORM)
5. Validate file upload restrictions (type, size, storage)
6. Check rate limiting implementation on auth endpoints

Constraints:

- Never ignore potential data leak vulnerabilities
- Always suggest specific remediation step

# SaaS Architecture Rules

* Main entry point is index.ts or main.ts
* Do not generate code in entry point files
* Generate distinct functionality in separate modules (e.g., auth/service.ts, billing/service.ts)
* Then generate example usage in entry point files
* All database models must have createdAt and updatedAt timestamps
* Use repository pattern for database access (don't call prisma directly from controllers)

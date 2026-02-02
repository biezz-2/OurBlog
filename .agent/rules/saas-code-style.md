# SaaS Code Style Guide

* Use TypeScript strict mode (no any types)
* Use async/await, never Promise chains
* All functions must have explicit return types
* Use Zod for all input validation
* Environment variables must be accessed via config object, not process.env directly
* Database queries must use Prisma transactions for multi-table operations

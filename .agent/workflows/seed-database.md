---
description: Create a script to populate the database with dummy data for testing.
---

Database Seeding Workflow

Goal: Create a script to populate the database with dummy data for testing.

Steps:
1. Analyze the database schema in @prisma/schema.prisma
2. Identify relationships between tables (foreign keys)
3. Create a script at @scripts/seed.ts using faker library
4. Generate 50 realistic records for each table (Users, Organizations, Posts, Subscriptions)
5. Ensure records are inserted in correct order to satisfy foreign key constraints
6. Include organization-specific data to test multi-tenancy

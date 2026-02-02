# Production Rollback Plan

## Purpose

This document outlines the procedures to revert changes in the Production environment in case of critical failure (e.g., deployment crash, data corruption, severe bug).

## Triggers for Rollback

* HTTP 500 Error rate > 1%.
* Critical feature failure (e.g., Login, Checkout, Post Creation broken).
* Data integrity warning (Migration failure).

## Level 1: Application Rollback (Vercel)

If the issue is code-related (Frontend/API):

1. **Dashboard**: Go to Vercel Project > Deployments.
2. **Instant Rollback**: Find the last healthy deployment (green status).
3. **Action**: Click the three dots (...) > **Redeploy** or **Instant Rollback**.
4. **Verification**: Verify `https://app.yourdomain.com` loads correctly.

## Level 2: Database Rollback (Prisma)

If the issue is a bad migration (e.g., column rename broke listing):

1. **Assess**: Check `DATABASE_URL` connectivity.
2. **Revert**:
    * If using `migrate deploy`: There is no auto-rollback.
    * **Action**: Create a *revert migration* locally that undoes the schema change.
    * `npx prisma migrate dev --name revert_bad_change`
    * Push this to `main` to trigger the CI/CD pipeline.
3. **Emergency**: Restore from Backup (Supabase/Neon Dashboard).
    * Go to Database Provider Dashboard > Backups.
    * Select "Point-in-time Recovery" (PITR) to just before the deployment.

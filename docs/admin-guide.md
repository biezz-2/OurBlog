# Admin Guide - Tenant Management

## Overview

This guide is for platform administrators managing tenants (organizations) and subscriptions.

## 1. Organization Management

* **Creating Organizations**: Use the `OrganizationSwitcher` in the top left to create or switch organizations.
* **inviting Members**:
    1. Go to **Settings** > **Members**.
    2. Enter the email address.
    3. Select role (`Admin` or `Member`).
    4. Send Invitation.

## 2. Validating Content

Admins can moderate content across sites in their organization.

* Go to **Dashboard** > **All Posts**.
* Filter by status (Published, Draft).

## 3. Billing & Subscriptions

### Plans

* **Free**: 1 Site, limited posts.
* **Pro**: Unlimited sites, custom domains.

### Managing Subscriptions

1. Go to **Settings** > **Billing**.
2. Click **Manage Subscription** to open the Stripe Customer Portal.
3. Here you can:
    * Upgrade/Downgrade plans.
    * Update payment methods.
    * View invoices.

## 4. System Monitoring

* **Status**: Check `/api/health` for system uptime.
* **Errors**: Critical application errors are logged to Sentry.
* **Database**: Connection pooling metrics available in Supabase dashboard.

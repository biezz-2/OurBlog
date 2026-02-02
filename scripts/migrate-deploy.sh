#!/bin/sh
# scripts/migrate-deploy.sh

echo "Starting Database Migration..."
# Ensure DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
  echo "Error: DATABASE_URL is not set."
  exit 1
fi

# Run Prisma Migrate Deploy
# This applies all pending migrations from prisma/migrations folder
npx prisma migrate deploy

echo "Migration finished."

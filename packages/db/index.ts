import { PrismaClient, Prisma } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

console.log('Initializing Prisma Client with PG Adapter...');
console.log('ENV DB URL:', process.env.DATABASE_URL ? 'FOUND' : 'MISSING');

const prismaClientSingleton = () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
};

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>;
}

export const db = globalThis.prismaGlobal ?? prismaClientSingleton();

// Tenant Isolation Helper
// Usage: const tenantDb = withTenant(orgId);
// tenantDb.post.findMany() -> automatically adds where: { orgId }
export function withTenant(orgId: string) {
  return db.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          // Models that require isolation
          const tenantModels = [
            'Post', 'Category', 'Tag', 'Media', 
            'SiteConfig', 'Subscription', 'Usage', 'Member'
          ]

          // Operations to intercept
          const readOperations = ['findUnique', 'findUniqueOrThrow', 'findFirst', 'findFirstOrThrow', 'findMany', 'count', 'aggregate', 'groupBy']
          const writeOperations = ['create', 'createMany', 'upsert', 'update', 'updateMany', 'delete', 'deleteMany']

          if (tenantModels.includes(model as string)) {
             // 1. Inject orgId into WHERE clause for Read/Update/Delete
             if (readOperations.includes(operation) || ['update', 'updateMany', 'delete', 'deleteMany'].includes(operation)) {
                (args as any).where = { ...(args as any).where, orgId }
             }

             // 2. Inject orgId into DATA for Create
             if (operation === 'create') {
                (args as any).data = { ...(args as any).data, orgId }
             }
             
             // 3. Handle CreateMany
             if (operation === 'createMany') {
                 if (Array.isArray((args as any).data)) {
                     (args as any).data = (args as any).data.map((d: any) => ({ ...d, orgId }))
                 } else {
                     (args as any).data = { ...(args as any).data, orgId }
                 }
             }
          }

          return query(args)
        }
      }
    }
  })
}

export * from "@prisma/client";

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = db;

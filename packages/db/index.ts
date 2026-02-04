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
export function withTenant(orgId: string | bigint | number) {
  return db.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          // Models that require isolation
          const tenantModels = [
            'Post', 'Category', 'Tag', 'Media', 
            'SiteConfig', 'Subscription', 'Usage', 'Member',
            'Page', 'Subscriber', 'Redirect' // Removed Analytics as it lacks orgId
          ]

          // Operations to intercept
          const readOperations = ['findUnique', 'findUniqueOrThrow', 'findFirst', 'findFirstOrThrow', 'findMany', 'count', 'aggregate', 'groupBy']
          const writeOperations = ['create', 'createMany', 'upsert', 'update', 'updateMany', 'delete', 'deleteMany']

          if (tenantModels.includes(model)) {
             const anyArgs = (args || {}) as any;

             let bigIntOrgId: bigint;
             
             if (typeof orgId === 'string' && orgId.startsWith('org_')) {
                // It's a Clerk ID, find the internal BigInt ID
                const organization = await db.organization.findUnique({
                   where: { clerkId: orgId },
                   select: { id: true }
                })
                bigIntOrgId = organization?.id ?? BigInt(-1)
             } else {
                try {
                  bigIntOrgId = typeof orgId === 'bigint' ? orgId : BigInt(orgId);
                } catch (e) {
                  bigIntOrgId = BigInt(-1);
                }
             }

             // 1. Inject orgId into WHERE clause for Read/Update/Delete
             if (readOperations.includes(operation) || ['update', 'updateMany', 'delete', 'deleteMany'].includes(operation)) {
                anyArgs.where = { ...anyArgs.where, orgId: bigIntOrgId }
             }

             // 2. Inject orgId into DATA for Create
             if (operation === 'create') {
                anyArgs.data = { ...anyArgs.data, orgId: bigIntOrgId }
             }
             
             // 3. Handle CreateMany
             if (operation === 'createMany') {
                  if (Array.isArray(anyArgs.data)) {
                     anyArgs.data = anyArgs.data.map((d: any) => ({ ...d, orgId: bigIntOrgId }))
                  } else if (anyArgs.data) {
                     anyArgs.data = { ...anyArgs.data, orgId: bigIntOrgId }
                  }
             }

             // 4. Handle Upsert
             if (operation === 'upsert') {
                anyArgs.create = { ...anyArgs.create, orgId: bigIntOrgId }
                anyArgs.update = { ...anyArgs.update, orgId: bigIntOrgId }
                anyArgs.where = { ...anyArgs.where, orgId: bigIntOrgId }
             }

             console.log(`[withTenant] Intercepted ${model}.${operation} for orgId: ${bigIntOrgId} (original: ${orgId})`);
             // Arg logging removed for production clarity, but remains in reproduction for now
             args = anyArgs;
          }

          return query(args)
        }
      }
    }
  })
}

export * from "@prisma/client";

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = db;

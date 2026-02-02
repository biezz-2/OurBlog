import 'dotenv/config'; 
console.log('DB URL Present:', !!process.env.DATABASE_URL);
import { db, withTenant } from '../packages/db';

async function main() {
  console.log('🔒 Starting Multi-Tenancy Isolation Test...');

  const orgAId = 'org_test_A_' + Date.now();
  const orgBId = 'org_test_B_' + Date.now();

  try {
    // 1. Setup Data for Org A
    console.log(`\n1. Creating Org A (${orgAId})...`);
    await db.organization.create({
      data: {
        id: orgAId,
        name: 'Tenant A',
        slug: orgAId,
        siteConfig: { create: { name: 'Tenant A' } } 
      }
    });

    // Create a Post for Org A
    const postA = await db.post.create({
        data: {
            title: 'Secret A Post',
            slug: 'secret-a',
            orgId: orgAId,
            authorId: 'user_mock', 
        }
    }).catch(async (e) => {
        // Fallback: Need a user. Create one.
        await db.user.upsert({
            where: { id: 'user_mock' },
            create: { id: 'user_mock', email: 'mock@test.com' },
            update: {}
        });
        return await db.post.create({
            data: {
                title: 'Secret A Post',
                slug: 'secret-a',
                orgId: orgAId,
                authorId: 'user_mock' 
            }
        });
    });
    console.log(`   ✅ Created Post A: ${postA.title}`);

    // 2. Setup Data for Org B
    console.log(`\n2. Creating Org B (${orgBId})...`);
    await db.organization.create({
      data: {
        id: orgBId,
        name: 'Tenant B',
        slug: orgBId,
        siteConfig: { create: { name: 'Tenant B' } } // Fixed: No orgId needed in nested
      }
    });

    // 3. Test Isolation: Tenant B tries to read Org A's data
    console.log(`\n3. 🕵️ Testing Leakage: Tenant B Client reading Post A...`);
    const tenantBClient = withTenant(orgBId);
    
    // Attempt to access Post A explicit ID
    const stolenPost = await tenantBClient.post.findUnique({
        where: { id: postA.id } 
        // Note: findUnique usually requires ID. 
        // Our extension adds AND { orgId: orgBId }. 
        // So this should fail (return null).
    });

    if (stolenPost) {
        console.error('   ❌ FAILURE: Tenant B was able to read Tenant A data!');
        console.error(stolenPost);
        process.exit(1);
    } else {
        console.log('   ✅ SUCCESS: Tenant B could NOT read Tenant A data (Received null).');
    }

    // 4. Test Isolation: Tenant B findMany
    console.log(`\n4. 🕵️ Testing Leakage: Tenant B Client findMany...`);
    const allPostsB = await tenantBClient.post.findMany();
    if (allPostsB.length > 0) {
        console.error('   ❌ FAILURE: Tenant B found posts that do not belong to it!');
        process.exit(1);
    } else {
        console.log('   ✅ SUCCESS: Tenant B found 0 posts.');
    }

  } catch (error) {
    console.error('Test Failed with Error:', error);
    process.exit(1);
  } finally {
    // Cleanup
    console.log('\n🧹 Cleaning up...');
    try {
        await db.organization.delete({ where: { id: orgAId } });
        await db.organization.delete({ where: { id: orgBId } });
        await db.user.delete({ where: { id: 'user_mock' } }).catch(() => {});
    } catch (cleanupErr) {
        console.warn('Cleanup failed (non-critical):', cleanupErr);
    }
  }
}

main();

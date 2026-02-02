import { db } from '@/lib/db'

// Mock the DB client
jest.mock('@/lib/db', () => ({
  db: {
    post: {
      findMany: jest.fn()
    }
  }
}))

import { getPostsBySite } from '@/lib/fetchers'

describe('Multi-tenancy Isolation', () => {
    it('accesses posts only for the specific orgId', async () => {
        const orgId = 'org_123'
        
        await getPostsBySite(orgId)
        
        // Verify prisma was called with the correct where clause
        expect(db.post.findMany).toHaveBeenCalledWith(expect.objectContaining({
            where: expect.objectContaining({
                site: expect.objectContaining({
                    orgId: orgId
                })
            })
        }))
    })
})

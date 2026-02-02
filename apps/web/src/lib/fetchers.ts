import { db } from '@/lib/db'
import { cache } from 'react'

export const getSiteConfig = cache(async (orgId: string) => {
  return await db.siteConfig.findUnique({
    where: { orgId }
  })
})

export const getDashboardStats = cache(async (orgId: string) => {
  const postsCount = await db.post.count({
      where: { orgId }
  })
  
  return {
    postsCount,
    storageUsed: 0 // Mock
  }
})

export const getSiteByDomain = cache(async (domain: string) => {
  try {
    const host = domain.split(':')[0]
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost'
    const isSubdomain = host.endsWith(`.${rootDomain}`)
    
    if (isSubdomain) {
        const subdomain = host.replace(`.${rootDomain}`, '')
        return await db.siteConfig.findUnique({
            where: { subdomain }
        })
    }
    
    // Checking custom domain
    return await db.siteConfig.findUnique({
        where: { customDomain: host }
    })
  } catch (error) {
    console.error('Database connection error in getSiteByDomain:', error)
    return null
  }
})

export const getPostsBySite = cache(async (siteId: string) => {
    return await db.post.findMany({
        where: {
            orgId: siteId,
            status: 'PUBLISHED'
        },
        orderBy: {
            createdAt: 'desc'
        }
    })
})

export const getPostBySlug = cache(async (siteId: string, slug: string) => {
    return await db.post.findFirst({
        where: {
            orgId: siteId,
            slug,
            status: 'PUBLISHED'
        },
        include: {
            author: true
        }
    })
})

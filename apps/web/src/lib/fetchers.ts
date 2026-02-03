import { cache } from 'react'

const API_URL = process.env.LARAVEL_API_URL || 'http://127.0.0.1:8000/api'

async function fetcher(endpoint: string, params: Record<string, string> = {}) {
  const url = new URL(`${API_URL}${endpoint}`)
  Object.entries(params).forEach(([key, value]) => url.searchParams.append(key, value))
  
  const res = await fetch(url.toString(), {
    next: { revalidate: 60 } // Cache for 60 seconds
  })
  
  if (!res.ok) {
    if (res.status === 404) return null
    throw new Error(`Failed to fetch ${endpoint}: ${res.statusText}`)
  }
  
  return res.json()
}

export const getSiteConfig = cache(async (orgId: string) => {
  // Simple stats for now, can be extended
  return await fetcher(`/site`, { orgId })
})

export const getDashboardStats = cache(async (orgId: string) => {
  // Stats could be served by a specific endpoint in Laravel
  return await fetcher(`/site`, { orgId }) // Placeholder
})

export const getSiteByDomain = cache(async (domain: string) => {
  try {
    const host = domain.split(':')[0]
    return await fetcher(`/site`, { domain: host })
  } catch (error) {
    console.error('API error in getSiteByDomain:', error)
    return null
  }
})

export const getPostsBySite = cache(async (siteId: string) => {
    return await fetcher(`/posts`, { orgId: siteId })
})

export const getPostBySlug = cache(async (siteId: string, slug: string) => {
    return await fetcher(`/post/${slug}`, { orgId: siteId })
})

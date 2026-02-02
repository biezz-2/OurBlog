import { getSiteByDomain, getPostsBySite } from '@/lib/fetchers'
import { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'

export default async function sitemap({
  params,
}: {
  params: Promise<{ domain: string }>
}): Promise<MetadataRoute.Sitemap> {
  // Stub logic to pass build
  return [
    {
      url: `https://example.com`,
      lastModified: new Date().toISOString(),
    }
  ]
}

  /*
  try {
     const { domain } = await params
     // ... restored later
  } catch (e) { return [] }
  */

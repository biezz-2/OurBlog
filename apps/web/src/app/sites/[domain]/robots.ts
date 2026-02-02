import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  // In a multi-tenant app, domain logic usually implies dynamic behavior
  // But standard robots.txt is often static per domain unless we get params?
  // Next.js app directory robots.ts doesn't implicitly get [domain] params easily in standard route
  // BUT because this file is inside [domain], it MIGHT be treated as dynamic route for robots.txt
  // However, robots.txt is usually at root /robots.txt. 
  // If we serve sites via subdomain rewrites, the user hits `sub.domain.com/robots.txt`.
  // Next.js middleware rewrites the request to `/sites/sub.domain.com/robots.txt`.
  // So this file will handle it.
  
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/dashboard/'],
    },
    sitemap: '/sitemap.xml', // Relative path works if serviced from root
  }
}

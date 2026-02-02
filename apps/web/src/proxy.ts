import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

// Define protected routes if needed (e.g., /dashboard)
const isProtectedRoute = createRouteMatcher(['/dashboard(.*)', '/api/upload(.*)'])

// Rate limit config
import { rateLimit } from '@/lib/rate-limit'

// Define api/auth routes that need protection
const isApiRoute = (path: string) => path.startsWith('/api') || path.startsWith('/trpc')

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
      await auth.protect()
  }

  const url = req.nextUrl
  const hostname = req.headers.get('host')!
  const ip = req.headers.get('x-forwarded-for') || '127.0.0.1'

  // Apply Rate Limiting to API routes
  if (isApiRoute(url.pathname)) {
    const { success, limit, reset, remaining } = await rateLimit(ip, { limit: 10, windowMs: 10000 })
    if (!success) {
      return new NextResponse('Too Many Requests', {
        status: 429,
        headers: {
          'X-RateLimit-Limit': limit.toString(),
          'X-RateLimit-Remaining': remaining.toString(),
          'X-RateLimit-Reset': reset.toString(),
        },
      })
    }
  }

  const searchParams = req.nextUrl.searchParams.toString()
  // Generic helper to get the path (e.g. /about)
  const path = `${url.pathname}${
    searchParams.length > 0 ? `?${searchParams}` : ''
  }`

  // 1. Differentiate between "app" domain, "marketing" domain, and "tenant" domains.
  // We use env vars to know what the root domain is (e.g. "localhost:3000" or "saas.com")
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'
  const appDomain = `app.${rootDomain}` // e.g. app.saas.com

  // Normalize hostname (remove port for simple checks checks, but keep it for localhost typically)
  // Logic: if hostname == rootDomain -> marketing
  // if hostname == appDomain -> dashboard
  // else -> tenant

  // 1. Marketing Site: If it's the root domain, just continue
  if (hostname === rootDomain) {
    return NextResponse.next()
  }

  // 2. App Dashboard
  if (hostname === appDomain) {
    // Rewrite to `/dashboard${path}`
    return NextResponse.rewrite(
      new URL(`/dashboard${path === '/' ? '' : path}`, req.url)
    )
  }

  // Tenant / Custom Domain
  // e.g. "acme.localhost:3000" or "myblog.com"
  // We verify if it is a subdomain of root or a custom domain.
  // For simplicity, we stick to treating everything else as a "site".

  // Rewrite to `/sites/[domain]${path}`
  return NextResponse.rewrite(
    new URL(`/sites/${hostname}${path}`, req.url)
  )
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}

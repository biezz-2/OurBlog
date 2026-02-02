import { ReactNode } from 'react'
import { getSiteByDomain } from '@/lib/fetchers'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'

// We can't generate metadata here easily without params, but Page will handle it.
// Layout handles common structure.

export default async function SiteLayout({ params, children }: { params: Promise<{ domain: string }>, children: ReactNode }) {
  const { domain } = await params
  const site = await getSiteByDomain(domain)
  
  if (!site) {
      notFound()
  }

  return (
    <div className="min-h-screen bg-white text-black font-sans antialiased dark:bg-black dark:text-white">
      {/* Theme Injection could happen here */}
      <header className="container mx-auto p-4 flex justify-between items-center">
         <h1 className="text-xl font-bold">{site.name}</h1>
          {/* Navigation/Menu could go here */}
      </header>
      <main className="container mx-auto p-4">
        {children}
      </main>
      <footer className="container mx-auto p-4 text-center text-sm text-neutral-500">
        &copy; {new Date().getFullYear()} {site.name}. Powered by SaaS Blog.
      </footer>
    </div>
  )
}

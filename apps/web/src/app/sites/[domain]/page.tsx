import { getSiteByDomain, getPostsBySite } from '@/lib/fetchers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Metadata } from 'next'
import Image from 'next/image'

export async function generateMetadata({ params }: { params: Promise<{ domain: string }> }): Promise<Metadata> {
    const { domain } = await params
    const site = await getSiteByDomain(domain)
    
    if (!site) return {}
    
    return {
        title: site.name,
        description: site.description || `Welcome to ${site.name}`,
        icons: site.faviconUrl ? [site.faviconUrl] : undefined,
    }
}

// Enable ISR with 60s cache
export const revalidate = 60;

export default async function SiteHomePage({ params }: { params: Promise<{ domain: string }> }) {
  const { domain } = await params
  const site = await getSiteByDomain(domain)
  
  if (!site) notFound() // Should be handled by layout but safe check
  
  const posts = await getPostsBySite(site.orgId)
  
  return (
    <div className="space-y-8">
        <section className="text-center py-10">
            <h2 className="text-4xl font-extrabold">{site.name}</h2>
            {site.description && <p className="mt-4 text-xl text-neutral-600 dark:text-neutral-400">{site.description}</p>}
        </section>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
                <Link href={`/${post.slug}`} key={post.id} className="group block border rounded-lg overflow-hidden hover:shadow-lg transition-shadow bg-white dark:bg-neutral-900 dark:border-neutral-800">
                   {post.image && (
                       <div className="aspect-video bg-neutral-100 dark:bg-neutral-800 relative">
                           {/* Use Next Image for optimization */}
                           <div className="relative w-full h-full">
                             <Image 
                               src={post.image} 
                               alt={post.title} 
                               fill
                               className="object-cover"
                               sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                             />
                           </div>
                       </div>
                   )}
                   <div className="p-4">
                       <h3 className="text-xl font-bold group-hover:text-blue-600 dark:group-hover:text-blue-400">{post.title}</h3>
                       {post.seoDescription && <p className="mt-2 text-neutral-500 line-clamp-2">{post.seoDescription}</p>}
                       <p className="mt-4 text-xs text-neutral-400">{new Date(post.createdAt).toLocaleDateString()}</p>
                   </div>
                </Link>
            ))}
            {posts.length === 0 && (
                <div className="col-span-full text-center py-20 text-neutral-500">
                    No posts yet. Check back soon!
                </div>
            )}
        </div>
    </div>
  )
}

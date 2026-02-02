import { getSiteByDomain, getPostBySlug } from '@/lib/fetchers'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'

import { constructMetadata } from '@/lib/seo/metadata'
import { generateArticleJsonLd, JsonLd } from '@/lib/seo/json-ld'

export async function generateMetadata({ params }: { params: Promise<{ domain: string, slug: string }> }): Promise<Metadata> {
    const { domain, slug } = await params
    const site = await getSiteByDomain(domain)
    if (!site) return {}
    
    const post = await getPostBySlug(site.orgId, slug)
    if (!post) return {}
    
    const url = `https://${domain}/posts/${slug}`
    
    return constructMetadata({
        title: post.title,
        description: post.seoDescription || post.title,
        image: post.image,
        url,
        siteName: site.name,
        publishedTime: post.createdAt.toISOString(),
        authors: post.author?.name ? [post.author.name] : undefined
    })
}

export default async function SitePostPage({ params }: { params: Promise<{ domain: string, slug: string }> }) {
  const { domain, slug } = await params
  const site = await getSiteByDomain(domain)
  
  if (!site) notFound()
  
  const post = await getPostBySlug(site.orgId, slug)
  
  if (!post) notFound()
  
  const url = `https://${domain}/posts/${slug}`
  const jsonLdData = generateArticleJsonLd(post, site, url)

  return (
    <article className="max-w-3xl mx-auto py-10">
        <JsonLd data={jsonLdData} />
        
        <header className="mb-8 text-center">
            <Link href="/" className="text-sm font-medium text-blue-600 hover:underline mb-4 block">&larr; Back to Home</Link>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4">{post.title}</h1>
            <div className="flex items-center justify-center gap-2 text-sm text-neutral-500">
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                {post.author?.name && (
                    <>
                    <span>&bull;</span>
                    <span>By {post.author.name}</span>
                    </>
                )}
            </div>
        </header>
        
        {post.image && (
            <div className="mb-10 rounded-xl overflow-hidden shadow-lg relative h-[400px] w-full">
                <Image 
                    src={post.image} 
                    alt={post.title} 
                    fill
                    className="object-cover"
                    priority
                />
            </div>
        )}
        
        <div 
            className="prose prose-lg dark:prose-invert mx-auto focus:outline-none"
            dangerouslySetInnerHTML={{ __html: post.html || '' }}
        />
    </article>
  )
}

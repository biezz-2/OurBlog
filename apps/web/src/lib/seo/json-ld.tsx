import { Post, SiteConfig, Organization, User } from '@prisma/client'

export function generateArticleJsonLd(post: Post & { author?: User | null }, site: SiteConfig | null, url: string) {
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.seoDescription || post.title, // Fallback
        image: post.image ? [post.image] : [],
        datePublished: post.createdAt.toISOString(),
        dateModified: post.updatedAt.toISOString(),
        author: {
            '@type': 'Person',
            name: post.author?.name || 'Unknown Author', 
            image: post.author?.avatarUrl
        },
        publisher: {
            '@type': 'Organization',
            name: site?.name || 'Blog Platform',
            logo: {
                '@type': 'ImageObject',
                url: site?.logoUrl || ''
            }
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': url
        }
    }
    return schema
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

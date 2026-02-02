import { Metadata } from 'next'
import { Post, SiteConfig } from '@prisma/client'

interface Props {
    title: string
    description: string
    image?: string | null
    url: string
    siteName?: string
    publishedTime?: string
    authors?: string[]
}

export function constructMetadata({
    title,
    description,
    image,
    url,
    siteName = 'Blog Platform',
    publishedTime,
    authors
}: Props): Metadata {
    const ogImage = image 
        ? [{ url: image }] 
        : [] // Fallback OG image usually

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            url,
            siteName,
            images: ogImage,
            type: 'article',
            publishedTime,
            authors
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: image ? [image] : [],
            creator: authors?.[0] // Assuming twitter handle might be in author config later
        },
        alternates: {
            canonical: url
        }
    }
}

import { MetadataRoute } from 'next';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    // Fetch posts from API
    const postsResponse = await fetch(`${API_URL}/api/v1/posts?orgId=default`, {
      next: { revalidate: 3600 }, // Revalidate every hour
    });

    if (!postsResponse.ok) {
      throw new Error('Failed to fetch posts');
    }

    const posts = await postsResponse.json();

    // Base URL - in production this should be from env
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1,
      },
      ...posts.map((post: any) => ({
        url: `${baseUrl}/posts/${post.slug}`,
        lastModified: new Date(post.updatedAt || post.createdAt),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
    ];
  } catch (error) {
    console.error('Error generating sitemap:', error);
    // Return minimal sitemap on error
    return [
      {
        url: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000',
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1,
      },
    ];
  }
}

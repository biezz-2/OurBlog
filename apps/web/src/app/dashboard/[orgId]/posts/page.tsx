import { PostsClient } from '@/components/admin/posts/PostsClient'
import { db, withTenant } from '@/lib/db'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

export default async function PostsPage({
  params
}: {
  params: Promise<{ orgId: string }>
}) {
  const { orgId } = await auth()
  if (!orgId) {
    redirect('/sign-in')
  }

  const tenantDb = withTenant(orgId)

  const posts = await tenantDb.post.findMany({
    include: {
      author: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  const formattedPosts = posts.map((post) => ({
    id: post.id,
    title: post.title,
    status: post.status as 'draft' | 'published' | 'archived',
    author: post.author.name || 'Unknown',
    createdAt: post.createdAt,
    views: 0, // Placeholder - implement analytics
  }))

  const { orgId: routeOrgId } = await params

  return <PostsClient posts={formattedPosts} orgId={routeOrgId} />
}

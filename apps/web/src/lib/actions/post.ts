'use server'

import { auth } from '@clerk/nextjs/server'
import { db, withTenant } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function createPost(formData: FormData) {
  const { orgId, userId } = await auth()
  
  if (!orgId || !userId) {
    return { error: 'Unauthorized' }
  }

  const tenantDb = withTenant(orgId)

  const title = formData.get('title') as string
  const slug = formData.get('slug') as string
  const htmlContent = formData.get('content') as string
  const seoDescription = formData.get('description') as string
  const published = formData.get('published') === 'true'

  try {
    const post = await tenantDb.post.create({
      data: {
        title,
        slug,
        html: htmlContent, // Storing HTML
        seoDescription, // Mapped from form 'description'
        status: published ? 'PUBLISHED' : 'DRAFT',
        orgId, // Kept for TS satisfaction, intercepted by withTenant
        authorId: userId, // Author (mapped from userId)
      }
    })

    revalidatePath(`/dashboard/${orgId}/posts`)
    return { success: true, postId: post.id }
  } catch (error) {
    console.error('Create Post Error:', error)
    // simplistic error check
    if ((error as any).code === 'P2002') {
        return { error: 'Slug already exists for this organization' }
    }
    return { error: 'Failed to create post' }
  }
}

export async function updatePost(postId: string, formData: FormData) {
    const { orgId } = await auth()
    if (!orgId) return { error: 'Unauthorized' }

    const tenantDb = withTenant(orgId)

    const title = formData.get('title') as string
    const htmlContent = formData.get('content') as string // Maps to html field
    const seoDescription = formData.get('description') as string
    const published = formData.get('published') === 'true'
    const slug = formData.get('slug') as string

    try {
        // Verify ownership/org context
        // withTenant adds where: { orgId } automatically
        const existing = await tenantDb.post.findFirst({
            where: {
                id: postId,
                // orgId // Implicitly added
            }
        })

        if (!existing) return { error: 'Post not found' }

        await tenantDb.post.update({
            where: { id: postId },
            data: {
                title,
                html: htmlContent,
                seoDescription,
                status: published ? 'PUBLISHED' : 'DRAFT',
                slug
            }
        })
        
        revalidatePath(`/dashboard/${orgId}/posts`)
        revalidatePath(`/dashboard/${orgId}/posts/${postId}`)
        return { success: true }
    } catch (error) {
        console.error('Update Post Error:', error)
        return { error: 'Failed to update post' }
    }
}

export async function deletePost(postId: string) {
    const { orgId } = await auth()
    if (!orgId) return { error: 'Unauthorized' }

    const tenantDb = withTenant(orgId)

    try {
        // Enforce Org isolation
        await tenantDb.post.delete({
            where: {
                id: postId,
                // orgId // Implicitly added
            }
        })
        revalidatePath(`/dashboard/${orgId}/posts`)
        return { success: true }
    } catch (error) {
        console.error('Delete Post Error:', error)
        return { error: 'Failed to delete post' }
    }
}

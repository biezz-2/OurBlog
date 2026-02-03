import { db } from '@/lib/db'
import { auth } from '@/auth'
import { notFound, redirect } from 'next/navigation'
import PostEditForm from '@/components/dashboard/post-edit-form'
// We need a wrapper client component for the form logic

// Let's perform a DB call here directly or add getPostById fetcher
async function getPostById(postId: string, orgId: string) {
    return await db.post.findFirst({
        where: { id: postId, orgId }
    })
}

export default async function PostEditorPage({ params }: { params: Promise<{ orgId: string, postId: string }> }) {
    const { orgId, postId } = await params
    const session = await auth()

    if (!session?.user) {
        redirect('/login')
    }
    
    // Optional: Check if user belongs to orgId via DB or session ext

    const post = await getPostById(postId, orgId)

    if (!post) {
        notFound()
    }
    
    // We need a Client Component for the actual editing form to handle Editor state
    // For now, I'll inline a simple structure but in reality I'll create `PostEditForm.tsx` via tool next.
    // This file serves as the Server Component loader.
    
    // Placeholder return until client component is ready
    return (
        <div className="flex flex-col space-y-4 p-8">
            <h1 className="text-2xl font-bold">Edit Post</h1>
           <PostEditForm post={{
               ...post,
               published: post.status === 'PUBLISHED'
           }} />
        </div>
    )
}

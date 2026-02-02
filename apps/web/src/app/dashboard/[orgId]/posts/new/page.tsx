'use client'

import { AdvancedEditor } from '@/components/editor/advanced-editor'
import { SeoScore } from '@/components/editor/seo-score'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState, useTransition } from 'react'
import { createPost } from '@/lib/actions/post'
import { toast } from 'sonner'
import { useParams, useRouter } from 'next/navigation'

export default function NewPostPage() {
    const params = useParams()
    const router = useRouter()
    const [title, setTitle] = useState('')
    const [slug, setSlug] = useState('')
    const [content, setContent] = useState('')
    const [isPending, startTransition] = useTransition()

    const handleSave = () => {
        if (!title || !content) {
            toast.error('Title and content required')
            return
        }
        
        // Simple auto-slug if empty
        const finalSlug = slug || title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')

        const formData = new FormData()
        formData.append('title', title)
        formData.append('slug', finalSlug)
        formData.append('content', content)
        formData.append('published', 'false') // Default draft
        // SEO extraction from content could happen here (extract first p as desc)
        formData.append('description', content.substring(0, 150))

        startTransition(async () => {
             const result = await createPost(formData)
             if (result.error) {
                 toast.error(result.error)
             } else {
                 toast.success('Post created!')
                 router.push(`/dashboard/${params.orgId}/posts`)
             }
        })
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">New Post</h1>
                <Button onClick={handleSave} disabled={isPending}>
                    {isPending ? 'Saving...' : 'Save Draft'}
                </Button>
            </div>

            <div className="space-y-4">
                <Input 
                    placeholder="Post Title" 
                    className="text-2xl font-bold h-14" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
                <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-sm">Slug:</span>
                    <Input 
                        placeholder="url-slug" 
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                    />
                </div>
                
                <AdvancedEditor onChange={setContent} />
                
                <div className="mt-8">
                    <SeoScore title={title} content={content} keyword={title.split(' ')[0]} />
                </div>
            </div>
        </div>
    )
}

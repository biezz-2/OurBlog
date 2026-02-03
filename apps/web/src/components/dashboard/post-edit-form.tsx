'use client'

import { useState } from 'react'
import { updatePost } from '@/lib/actions/post'
import { AdvancedEditor } from '@/components/editor/advanced-editor'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

interface PostEditFormProps {
  post: {
    id: string
    title: string
    content?: unknown 
    html: string | null
    seoDescription: string | null 
    slug: string
    published: boolean
  }
}

export default function PostEditForm({ post }: PostEditFormProps) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [content, setContent] = useState(post.html || '') 
  const [published, setPublished] = useState(post.published)
  
  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsPending(true)
    
    const formData = new FormData(event.currentTarget)
    formData.set('content', content)
    formData.set('published', published.toString())
    
    const result = await updatePost(post.id, formData)
    
    if (result.success) {
       toast.success('Post updated successfully')
       router.refresh()
    } else {
       toast.error(result.error || 'Something went wrong')
    }
    setIsPending(false)
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-4xl">
      <div className="grid gap-4">
        <div className="grid gap-2">
            <Label htmlFor="title">Title</Label>
            <Input 
              name="title" 
              id="title" 
              defaultValue={post.title} 
              className="text-lg font-medium"
              required
            />
        </div>
        
        <div className="grid gap-2">
             <Label htmlFor="slug">Slug</Label>
             <Input 
               name="slug" 
               id="slug" 
               defaultValue={post.slug} 
               required
             />
        </div>

        <div className="grid gap-2">
             <Label htmlFor="description">Description (SEO)</Label>
             <Textarea 
               name="description" 
               id="description" 
               defaultValue={post.seoDescription || ''} 
               rows={3}
             />
        </div>

        <div className="grid gap-2">
            <Label>Content</Label>
            <AdvancedEditor defaultValue={content} onChange={setContent} />
        </div>
      </div>

      <div className="flex items-center justify-between border-t pt-4">
          <div className="flex items-center space-x-2">
              <Switch 
                  id="published" 
                  checked={published}
                  onCheckedChange={setPublished}
              />
              <Label htmlFor="published">Published</Label>
          </div>

          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
      </div>
    </form>
  )
}

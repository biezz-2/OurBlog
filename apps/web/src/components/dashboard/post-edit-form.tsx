'use client'

import { useState } from 'react'
import { updatePost } from '@/lib/actions/post'
import Editor from '@/components/editor/tiptap-editor'
import { useRouter } from 'next/navigation'

interface PostEditFormProps {
  post: {
    id: string
    title: string
    content?: unknown // Json type handled as unknown in params
    html: string | null
    seoDescription: string | null // Mapped from DB
    slug: string
    published: boolean
  }
}

export default function PostEditForm({ post }: PostEditFormProps) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [content, setContent] = useState(post.html || '') // Use HTML content
  
  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsPending(true)
    
    const formData = new FormData(event.currentTarget)
    formData.set('content', content)
    
    const result = await updatePost(post.id, formData)
    
    if (result.success) {
       router.refresh()
    } else {
       alert('Something went wrong')
    }
    setIsPending(false)
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-2">
        <label htmlFor="title" className="text-sm font-medium">Title</label>
        <input 
          name="title" 
          id="title" 
          defaultValue={post.title} 
          className="border rounded px-3 py-2 w-full dark:bg-neutral-900 dark:border-neutral-800"
          required
        />
      </div>
      
      <div className="grid gap-2">
         <label htmlFor="slug" className="text-sm font-medium">Slug</label>
         <input 
           name="slug" 
           id="slug" 
           defaultValue={post.slug} 
           className="border rounded px-3 py-2 w-full dark:bg-neutral-900 dark:border-neutral-800"
           required
         />
      </div>

       <div className="grid gap-2">
         <label htmlFor="description" className="text-sm font-medium">Description</label>
         <textarea 
           name="description" 
           id="description" 
           defaultValue={post.seoDescription || ''} 
           className="border rounded px-3 py-2 w-full dark:bg-neutral-900 dark:border-neutral-800"
           rows={3}
         />
      </div>

      <div className="grid gap-2">
        <label className="text-sm font-medium">Content</label>
        <Editor initialContent={content} onChange={setContent} />
      </div>

      <div className="flex items-center gap-2">
         <label htmlFor="published" className="text-sm font-medium">Published</label>
         <input 
            type="checkbox" 
            name="published" 
            value="true" 
            defaultChecked={post.published}
         />
      </div>

      <button 
        type="submit" 
        disabled={isPending}
        className="bg-black text-white px-4 py-2 rounded hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-black"
      >
        {isPending ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  )
}

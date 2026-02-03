'use client'

import { useEditor, EditorContent, TiptapBubbleMenu as BubbleMenu } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import TiptapImage from '@tiptap/extension-image'
import TiptapLink from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { Markdown } from 'tiptap-markdown'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { 
  Bold, 
  Italic, 
  Heading2, 
  Heading3,
  Quote, 
  List, 
  ListOrdered, 
  Image as ImageIcon, 
  Link as LinkIcon,
  Code
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Input } from '@/components/ui/input'

interface EditorProps {
  defaultValue?: string
  onChange: (value: string) => void
}

export function AdvancedEditor({ defaultValue, onChange }: EditorProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')

  const handleImageUpload = async (file: File): Promise<string | undefined> => {
      setIsUploading(true)
      const formData = new FormData()
      formData.append('file', file)

      try {
          // Replace with actual API call to Gateway -> CMS -> S3/R2
          const res = await fetch('/api/upload', {
              method: 'POST',
              body: formData
          })
          if (!res.ok) throw new Error('Upload failed')
          const data = await res.json()
          return data.url
      } catch (e) {
          toast.error('Failed to upload image')
      } finally {
          setIsUploading(false)
      }
      return undefined
  }

  const editor = useEditor({
    extensions: [
      StarterKit,
      Markdown,
      TiptapImage.configure({
          allowBase64: true,
          HTMLAttributes: {
             class: 'rounded-lg border border-border',
          },
      }),
      TiptapLink.configure({
          openOnClick: false,
          HTMLAttributes: {
            class: 'text-primary underline underline-offset-4',
          },
      }),
      Placeholder.configure({
        placeholder: 'Press "/" for commands...',
      }),
    ],
    content: defaultValue || '',
    editorProps: {
        attributes: {
            class: 'prose prose-neutral dark:prose-invert max-w-none focus:outline-none min-h-[400px] px-4 py-2',
        },
        handleDrop: (view, event, slice, moved) => {
            if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) {
              const file = event.dataTransfer.files[0]
              if (file.type.startsWith('image/')) {
                  handleImageUpload(file).then(url => {
                      if (url) {
                          const { schema } = view.state
                          const coordinates = view.posAtCoords({ left: event.clientX, top: event.clientY })
                          view.dispatch(view.state.tr.insert(coordinates!.pos, schema.nodes.image.create({ src: url })))
                      }
                  })
                  return true
              }
            }
            return false
        }
    },
    onUpdate: ({ editor }) => {
      // Return HTML for now, backend can convert or store as is.
      const html = editor.getHTML()
      onChange(html)
    },
  })

  // Prevent hydration mismatch for defaultValue
  useEffect(() => {
     if (editor && defaultValue && editor.isEmpty) {
        // editor.commands.setContent(defaultValue)
     }
  }, [defaultValue, editor])

  if (!editor) return null

  const addImage = () => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.onchange = async () => {
          if (input.files?.length) {
              const url = await handleImageUpload(input.files[0])
              if (url) {
                  editor.chain().focus().setImage({ src: url }).run()
              }
          }
      }
      input.click()
  }

  const setLink = () => {
    if (linkUrl) {
      editor.chain().focus().extendMarkRange('link').setLink({ href: linkUrl }).run()
      setLinkUrl('')
    }
  }

  return (
    <div className="relative w-full border rounded-lg bg-background shadow-sm">
      <div className="flex flex-wrap items-center gap-1 border-b p-2 bg-muted/30">
        <Button 
            variant={editor.isActive('bold') ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => editor.chain().focus().toggleBold().run()}
            className="h-8 w-8 p-0"
        >
            <Bold className="h-4 w-4" />
        </Button>
        <Button 
            variant={editor.isActive('italic') ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className="h-8 w-8 p-0"
        >
            <Italic className="h-4 w-4" />
        </Button>
        <Separator orientation="vertical" className="mx-1 h-6" />
        <Button 
            variant={editor.isActive('heading', { level: 2 }) ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className="h-8 w-8 p-0"
        >
            <Heading2 className="h-4 w-4" />
        </Button>
        <Button 
            variant={editor.isActive('heading', { level: 3 }) ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className="h-8 w-8 p-0"
        >
            <Heading3 className="h-4 w-4" />
        </Button>
        <Separator orientation="vertical" className="mx-1 h-6" />
        <Button 
            variant={editor.isActive('bulletList') ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className="h-8 w-8 p-0"
        >
            <List className="h-4 w-4" />
        </Button>
        <Button 
            variant={editor.isActive('orderedList') ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className="h-8 w-8 p-0"
        >
            <ListOrdered className="h-4 w-4" />
        </Button>
        <Separator orientation="vertical" className="mx-1 h-6" />
        <Button 
            variant={editor.isActive('blockquote') ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className="h-8 w-8 p-0"
        >
            <Quote className="h-4 w-4" />
        </Button>
        <Button 
            variant={editor.isActive('codeBlock') ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            className="h-8 w-8 p-0"
        >
            <Code className="h-4 w-4" />
        </Button>
        
        <Separator orientation="vertical" className="mx-1 h-6" />
        
        <Popover>
            <PopoverTrigger asChild>
                <Button 
                    variant={editor.isActive('link') ? 'secondary' : 'ghost'} 
                    size="sm"
                    className="h-8 w-8 p-0"
                >
                    <LinkIcon className="h-4 w-4" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-2" align="start">
                <div className="flex gap-2">
                    <Input 
                        placeholder="https://example.com" 
                        value={linkUrl} 
                        onChange={(e) => setLinkUrl(e.target.value)}
                    />
                    <Button onClick={setLink} size="sm">Set</Button>
                </div>
            </PopoverContent>
        </Popover>

        <Button 
            variant="ghost" 
            size="sm" 
            onClick={addImage}
            className="h-8 w-8 p-0"
        >
            <ImageIcon className="h-4 w-4" />
        </Button>
        {isUploading && <span className="text-xs text-muted-foreground animate-pulse ml-2">Uploading...</span>}
      </div>

      <BubbleMenu className="flex overflow-hidden rounded-md border bg-background shadow-md">
        <Button 
            variant={editor.isActive('bold') ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => editor.chain().focus().toggleBold().run()}
            className="h-8 w-8 rounded-none p-0"
        >
            <Bold className="h-4 w-4" />
        </Button>
        <Button 
            variant={editor.isActive('italic') ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className="h-8 w-8 rounded-none p-0"
        >
            <Italic className="h-4 w-4" />
        </Button>
        <Button 
            variant={editor.isActive('heading', { level: 2 }) ? 'secondary' : 'ghost'} 
            size="sm" 
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className="h-8 w-8 rounded-none p-0"
        >
            <Heading2 className="h-4 w-4" />
        </Button>
      </BubbleMenu>

      <EditorContent editor={editor} />
    </div>
  )
}

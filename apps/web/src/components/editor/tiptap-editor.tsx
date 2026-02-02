'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { useEffect } from 'react'

interface EditorProps {
  initialContent?: string
  onChange: (content: string) => void
  editable?: boolean
}

export default function Editor({ initialContent, onChange, editable = true }: EditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-500 underline',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'rounded-lg border border-neutral-200 dark:border-neutral-800',
        },
      }),
      Placeholder.configure({
        placeholder: 'Start writing your amazing story...',
      }),
    ],
    content: initialContent,
    editable,
    editorProps: {
      attributes: {
        class: 'prose prose-lg dark:prose-invert focus:outline-none max-w-none min-h-[300px]',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  // Update content if initialContent changes (e.g. loaded from DB)
  useEffect(() => {
    if (editor && initialContent && editor.getHTML() !== initialContent) {
        // editor.commands.setContent(initialContent) 
    }
  }, [initialContent, editor])

  if (!editor) return null

  return (
    <div className="relative w-full border rounded-lg p-4 bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800">
      <EditorContent editor={editor} />
    </div>
  )
}

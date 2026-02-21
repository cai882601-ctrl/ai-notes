'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import { DragHandle } from './editor/DragHandle'
import 'tippy.js/dist/tippy.css'
import { useCallback, useEffect, useMemo, useRef, forwardRef, useImperativeHandle } from 'react'
import { cn } from '@/lib/utils'
import { compressImage } from '@/lib/utils/image'
import { createEditorExtensions } from './editor/extensions'
import { editorClassName } from './editor/editor-config'
import { createPasteHandlers } from './editor/paste-handlers'
import { EditorBubbleMenu } from './editor/bubble-menu'

// Track pending uploads: localUrl -> { file, status, remoteUrl }
interface PendingUpload {
  file: File
  status: 'uploading' | 'success' | 'error'
  remoteUrl?: string
}
const pendingUploads = new Map<string, PendingUpload>()

interface TiptapEditorProps {
  content: string
  onChange: (content: string) => void
  placeholder?: string
  autoFocus?: boolean
  className?: string
  textColor?: string
  onBlur?: () => void
}

// Public API exposed via ref
export interface TiptapEditorRef {
  insertBlock: (blockType: string) => void
  formatText: (format: string) => void
  insertTimestamp: () => void
  focus: () => void
}

// Editor now uses 100% of parent container (Craft.do style)
// Parent component controls the size via className or wrapper

export const TiptapEditor = forwardRef<TiptapEditorRef, TiptapEditorProps>(function TiptapEditor({
  content,
  onChange,
  placeholder = "Type '/' for commands, or use # for headings",
  autoFocus = false,
  className,
  textColor,
  onBlur,
}, ref) {
  const localUrlsRef = useRef<Set<string>>(new Set())
  const editorContainerRef = useRef<HTMLDivElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)

  const extensions = useMemo(() => createEditorExtensions(placeholder), [placeholder])

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions,
    content,
    autofocus: autoFocus,
    editorProps: {
      attributes: {
        class: editorClassName,
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  const replaceImageSrc = useCallback((oldSrc: string, newSrc: string, status?: string | null) => {
    if (!editor) return

    const { doc } = editor.state
    let found = false

    doc.descendants((node, pos) => {
      if (found) return false
      if (node.type.name === 'image' && node.attrs.src === oldSrc) {
        found = true
        editor.chain()
          .setNodeSelection(pos)
          .updateAttributes('image', {
            src: newSrc,
            'data-upload-status': status || null,
          })
          .run()
        return false
      }
    })
  }, [editor])

  const uploadImage = useCallback(
    async (file: File) => {
      if (!editor) return

      const localUrl = URL.createObjectURL(file)
      localUrlsRef.current.add(localUrl)

      editor.chain().focus().insertContent({
        type: 'image',
        attrs: { src: localUrl },
      }).run()

      pendingUploads.set(localUrl, { file, status: 'uploading' })

      try {
        const compressed = await compressImage(file, {
          maxWidth: 1920,
          maxHeight: 1080,
          quality: 0.85,
        })

        const formData = new FormData()
        formData.append('file', compressed)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (!response.ok) {
          const error = await response.json()
          console.error('Upload failed:', error)
          pendingUploads.set(localUrl, { file, status: 'error' })
          replaceImageSrc(localUrl, localUrl, 'error')
          return
        }

        const { url: remoteUrl } = await response.json()

        pendingUploads.set(localUrl, { file, status: 'success', remoteUrl })
        replaceImageSrc(localUrl, remoteUrl, null)

        setTimeout(() => {
          URL.revokeObjectURL(localUrl)
          localUrlsRef.current.delete(localUrl)
          pendingUploads.delete(localUrl)
        }, 1000)
      } catch (error) {
        console.error('Upload error:', error)
        pendingUploads.set(localUrl, { file, status: 'error' })
        replaceImageSrc(localUrl, localUrl, 'error')
      }
    },
    [editor, replaceImageSrc]
  )

  const uploadMultipleImages = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return

      for (const file of files) {
        await uploadImage(file)
      }
    },
    [uploadImage]
  )

  useEffect(() => {
    if (!editor) return
    const pasteHandlers = createPasteHandlers({ uploadImage, uploadMultipleImages })
    editor.setOptions({
      editorProps: {
        attributes: {
          class: editorClassName,
        },
        ...pasteHandlers,
        handleDOMEvents: {
          blur: () => {
            onBlur?.()
            return false
          },
        },
      },
    })
  }, [editor, uploadImage, uploadMultipleImages, onBlur])

  // Sync content from props
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  // Cleanup local URLs on unmount
  useEffect(() => {
    const urls = localUrlsRef.current
    return () => {
      urls.forEach(url => URL.revokeObjectURL(url))
    }
  }, [])


  const setLink = useCallback(() => {
    if (!editor) return

    const previousUrl = editor.getAttributes('link').href
    const url = window.prompt('Enter URL:', previousUrl)

    if (url === null) return

    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  // Expose editor commands via ref
  useImperativeHandle(ref, () => ({
    insertBlock: (blockType: string) => {
      if (!editor) return

      switch (blockType) {
        case 'image':
          // Trigger file input for image
          const imageInput = document.createElement('input')
          imageInput.type = 'file'
          imageInput.accept = 'image/*'
          imageInput.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0]
            if (file) uploadImage(file)
          }
          imageInput.click()
          break
        case 'table':
          editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          break
        case 'code':
          editor.chain().focus().toggleCodeBlock().run()
          break
        case 'todo':
          editor.chain().focus().toggleTaskList().run()
          break
        case 'quote':
          editor.chain().focus().toggleBlockquote().run()
          break
        case 'divider':
          editor.chain().focus().setHorizontalRule().run()
          break
        default:
          break
      }
    },
    formatText: (format: string) => {
      if (!editor) return

      switch (format) {
        case 'bold':
          editor.chain().focus().toggleBold().run()
          break
        case 'italic':
          editor.chain().focus().toggleItalic().run()
          break
        case 'underline':
          editor.chain().focus().toggleUnderline().run()
          break
        case 'strike':
          editor.chain().focus().toggleStrike().run()
          break
        case 'highlight':
          editor.chain().focus().toggleHighlight().run()
          break
        case 'link':
          setLink()
          break
        case 'h1':
          editor.chain().focus().toggleHeading({ level: 1 }).run()
          break
        case 'h2':
          editor.chain().focus().toggleHeading({ level: 2 }).run()
          break
        case 'h3':
          editor.chain().focus().toggleHeading({ level: 3 }).run()
          break
        case 'bullet':
          editor.chain().focus().toggleBulletList().run()
          break
        case 'numbered':
          editor.chain().focus().toggleOrderedList().run()
          break
        case 'left':
          editor.chain().focus().setTextAlign('left').run()
          break
        case 'center':
          editor.chain().focus().setTextAlign('center').run()
          break
        case 'right':
          editor.chain().focus().setTextAlign('right').run()
          break
        default:
          break
      }
    },
    insertTimestamp: () => {
      if (!editor) return
      const now = new Date()
      const timestamp = new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(now)
      editor.chain().focus().insertContent(timestamp).run()
    },
    focus: () => {
      editor?.commands.focus()
    },
  }), [editor, setLink, uploadImage])

  if (!editor) {
    return null
  }

  return (
    <div
      ref={shellRef}
      className={cn(
        'relative w-full',
        className
      )}
    >
      {/* Drag Handle */}
      {editor && <DragHandle editor={editor} containerRef={shellRef} />}
      <EditorBubbleMenu editor={editor} onSetLink={setLink} containerRef={shellRef} />

{/* Editor Content Area - Height adapts to content and parent */}
<div
  ref={editorContainerRef}
  className="w-full"
  style={{ color: textColor || 'var(--craft-text-secondary)' }}
>
  <EditorContent editor={editor} className="outline-none" />
</div>
    </div >
  )
})

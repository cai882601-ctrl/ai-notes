'use client'

import { useEffect, useState } from 'react'
import type { Editor } from '@tiptap/react'
import { NodeSelection } from '@tiptap/pm/state'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  Link as LinkIcon,
  Highlighter,
  Heading1,
  Heading2,
  Palette,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const TEXT_COLORS = [
  { name: 'Default', color: 'inherit' },
  { name: 'Gray', color: '#6B7280' },
  { name: 'Brown', color: '#92400E' },
  { name: 'Orange', color: '#EA580C' },
  { name: 'Yellow', color: '#CA8A04' },
  { name: 'Green', color: '#16A34A' },
  { name: 'Blue', color: '#2563EB' },
  { name: 'Purple', color: '#9333EA' },
  { name: 'Pink', color: '#DB2777' },
  { name: 'Red', color: '#DC2626' },
]

interface BubbleMenuProps {
  editor: Editor | null
  onSetLink: () => void
  containerRef?: React.RefObject<HTMLDivElement | null>
}

export function EditorBubbleMenu({ editor, onSetLink, containerRef }: BubbleMenuProps) {
  const [bubbleMenuProps, setBubbleMenuProps] = useState<{ visible: boolean; top: number; left: number } | null>(null)
  const [showColorPicker, setShowColorPicker] = useState(false)

  useEffect(() => {
    if (!editor) return

    const updateBubbleMenu = () => {
      const { selection } = editor.state
      const { empty } = selection

      if (empty) {
        setBubbleMenuProps(null)
        setShowColorPicker(false)
        return
      }

      if (selection instanceof NodeSelection) {
        const selectedNode = selection.node
        if (selectedNode.type.name === 'image') {
          setBubbleMenuProps(null)
          setShowColorPicker(false)
          return
        }
      }

      const { from, to } = selection
      const start = editor.view.coordsAtPos(from)
      const end = editor.view.coordsAtPos(to)

      const containerRect = containerRef?.current?.getBoundingClientRect()
      const baseLeft = containerRect?.left ?? 0
      const baseTop = containerRect?.top ?? 0

      const selectionLeft = (start.left + end.right) / 2
      const selectionTop = Math.min(start.top, end.top)
      const selectionBottom = Math.max(start.bottom, end.bottom)

      let top = selectionTop - baseTop - 48
      if (top < 8) {
        top = selectionBottom - baseTop + 12
      }

      setBubbleMenuProps({
        visible: true,
        top,
        left: selectionLeft - baseLeft,
      })
    }

    const handleBlur = () => {
      setBubbleMenuProps(null)
      setShowColorPicker(false)
    }

    editor.on('selectionUpdate', updateBubbleMenu)
    editor.on('blur', handleBlur)
    window.addEventListener('scroll', updateBubbleMenu, true)

    return () => {
      editor.off('selectionUpdate', updateBubbleMenu)
      editor.off('blur', handleBlur)
      window.removeEventListener('scroll', updateBubbleMenu, true)
    }
  }, [editor, containerRef])

  if (!editor || !bubbleMenuProps?.visible) return null

  return (
    <div
      className="bubble-menu absolute z-50 flex items-center gap-1 p-1.5 bg-[var(--craft-bg-card)] rounded-[12px] shadow-craft-editor border border-black/[0.08] animate-in fade-in zoom-in-95 duration-200"
      style={{
        top: bubbleMenuProps.top,
        left: bubbleMenuProps.left,
        transform: 'translateX(-50%)',
      }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="flex items-center gap-0.5">
        <BubbleButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} label="Heading 1"><Heading1 className="h-4 w-4" /></BubbleButton>
        <BubbleButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} label="Heading 2"><Heading2 className="h-4 w-4" /></BubbleButton>
        <div className="w-px h-4 bg-[var(--craft-border)] mx-1" />
        <BubbleButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} label="Bold"><Bold className="h-4 w-4" /></BubbleButton>
        <BubbleButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} label="Italic"><Italic className="h-4 w-4" /></BubbleButton>
        <BubbleButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} label="Underline"><UnderlineIcon className="h-4 w-4" /></BubbleButton>
        <BubbleButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} label="Strikethrough"><Strikethrough className="h-4 w-4" /></BubbleButton>
        <div className="w-px h-4 bg-[var(--craft-border)] mx-1" />
        <BubbleButton onClick={() => editor.chain().focus().toggleHighlight().run()} active={editor.isActive('highlight')} label="Highlight"><Highlighter className="h-4 w-4" /></BubbleButton>
        <BubbleButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} label="Code"><Code className="h-4 w-4" /></BubbleButton>
        <BubbleButton onClick={onSetLink} active={editor.isActive('link')} label="Link"><LinkIcon className="h-4 w-4" /></BubbleButton>
        <div className="w-px h-4 bg-[var(--craft-border)] mx-1" />
        <div className="relative">
          <BubbleButton
            onClick={() => setShowColorPicker(!showColorPicker)}
            active={showColorPicker}
            label="Text Color"
          >
            <Palette className="h-4 w-4" />
          </BubbleButton>
          {showColorPicker && (
            <div
              className="absolute top-full left-1/2 -translate-x-1/2 mt-2 p-2 bg-[color:var(--craft-bg-card)] rounded-lg shadow-lg border border-[var(--craft-border)] z-50 w-[164px]"
              onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
            >
              <div className="flex flex-wrap gap-1">
                {TEXT_COLORS.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => {
                      if (c.color === 'inherit') {
                        editor.chain().focus().unsetColor().run()
                      } else {
                        editor.chain().focus().setColor(c.color).run()
                      }
                      setShowColorPicker(false)
                    }}
                    className="w-6 h-6 rounded-full border border-[var(--craft-border)] hover:scale-110 transition-transform"
                    style={{ backgroundColor: c.color === 'inherit' ? 'var(--craft-bg-card)' : c.color }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface BubbleButtonProps {
  onClick: () => void
  active?: boolean
  children: React.ReactNode
  label: string
}

function BubbleButton({ onClick, active, children, label }: BubbleButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'p-1.5 rounded-[6px] text-craft-secondary hover:text-craft-primary hover:bg-craft-hover transition-colors',
        active && 'text-[var(--craft-accent)] bg-[var(--craft-accent-light)] hover:bg-[var(--craft-accent-light)] hover:text-[var(--craft-accent)]'
      )}
      title={label}
      type="button"
    >
      {children}
    </button>
  )
}

'use client'

import { Node, mergeAttributes } from '@tiptap/core'
import { NodeViewWrapper, NodeViewProps, ReactNodeViewRenderer } from '@tiptap/react'
import { useState, useCallback, useRef } from 'react'
import { cn } from '@/lib/utils'
import { AlignLeft, AlignCenter, AlignRight, Trash2, Maximize2 } from 'lucide-react'

// Image alignment type
type ImageAlignment = 'left' | 'center' | 'right'

// Resizable Image Node View Component
function ResizableImageComponent({ node, updateAttributes, selected, deleteNode, editor, getPos }: NodeViewProps) {
  const [isResizing, setIsResizing] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const imageRef = useRef<HTMLImageElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const startPosRef = useRef({ x: 0, y: 0, width: 0, height: 0 })

  const { src, alt, title, width, height, alignment = 'center' } = node.attrs

  // Handle resize start
  const handleResizeStart = useCallback((e: React.MouseEvent, direction: string) => {
    e.preventDefault()
    e.stopPropagation()

    const img = imageRef.current
    if (!img) return

    setIsResizing(true)
    startPosRef.current = {
      x: e.clientX,
      y: e.clientY,
      width: img.offsetWidth,
      height: img.offsetHeight,
    }

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startPosRef.current.x
      const deltaY = moveEvent.clientY - startPosRef.current.y

      let newWidth = startPosRef.current.width
      let newHeight = startPosRef.current.height

      // Calculate new dimensions based on direction
      if (direction.includes('right')) {
        newWidth = Math.max(100, startPosRef.current.width + deltaX)
      }
      if (direction.includes('left')) {
        newWidth = Math.max(100, startPosRef.current.width - deltaX)
      }
      if (direction.includes('bottom')) {
        newHeight = Math.max(50, startPosRef.current.height + deltaY)
      }

      // Maintain aspect ratio when resizing from corners
      if (direction.includes('right') || direction.includes('left')) {
        const aspectRatio = startPosRef.current.height / startPosRef.current.width
        newHeight = newWidth * aspectRatio
      }

      updateAttributes({ width: Math.round(newWidth), height: Math.round(newHeight) })
    }

    const handleMouseUp = () => {
      setIsResizing(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [updateAttributes])

  // Handle alignment change
  const handleAlignmentChange = useCallback((newAlignment: ImageAlignment) => {
    updateAttributes({ alignment: newAlignment })
  }, [updateAttributes])

  // Handle delete
  const handleDelete = useCallback(() => {
    deleteNode()
  }, [deleteNode])

  // Handle reset size
  const handleResetSize = useCallback(() => {
    updateAttributes({ width: null, height: null })
  }, [updateAttributes])

  // Alignment styles
  const alignmentStyles: Record<ImageAlignment, string> = {
    left: 'mr-auto',
    center: 'mx-auto',
    right: 'ml-auto',
  }

  return (
    <NodeViewWrapper className="relative my-4">
      <div
        ref={containerRef}
        className={cn(
          'relative inline-block max-w-full',
          alignmentStyles[alignment as ImageAlignment] || alignmentStyles.center,
          selected && 'ring-2 ring-blue-500 ring-offset-2',
          isResizing && 'select-none'
        )}
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => !isResizing && setShowControls(false)}
        style={{
          display: 'block',
          width: width ? `${width}px` : 'auto'
        }}
      >
        {/* Image */}
        <img
          ref={imageRef}
          src={src}
          alt={alt || ''}
          title={title || ''}
          className={cn(
            'block rounded-lg max-w-full h-auto',
            'transition-shadow duration-200',
            (showControls || selected) && 'shadow-lg'
          )}
          style={{
            width: width ? `${width}px` : 'auto',
            height: height ? `${height}px` : 'auto',
          }}
          draggable={false}
        />

        {/* Resize handles - only show when selected or hovered */}
        {(showControls || selected) && (
          <>
            {/* Corner handles */}
            <div
              className="absolute -right-1.5 -bottom-1.5 w-3 h-3 bg-[var(--craft-accent)] rounded-full cursor-se-resize hover:bg-[color:var(--craft-accent)]/90 shadow-md z-10"
              onMouseDown={(e) => handleResizeStart(e, 'right-bottom')}
            />
            <div
              className="absolute -left-1.5 -bottom-1.5 w-3 h-3 bg-[var(--craft-accent)] rounded-full cursor-sw-resize hover:bg-[color:var(--craft-accent)]/90 shadow-md z-10"
              onMouseDown={(e) => handleResizeStart(e, 'left-bottom')}
            />

            {/* Edge handles */}
            <div
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-8 bg-[var(--craft-accent)] rounded-full cursor-e-resize hover:bg-[color:var(--craft-accent)]/90 shadow-md z-10"
              onMouseDown={(e) => handleResizeStart(e, 'right')}
            />
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-8 bg-[var(--craft-accent)] rounded-full cursor-w-resize hover:bg-[color:var(--craft-accent)]/90 shadow-md z-10"
              onMouseDown={(e) => handleResizeStart(e, 'left')}
            />
          </>
        )}

        {/* Toolbar */}
        {(showControls || selected) && (
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1 bg-[color:var(--craft-bg-card)] rounded-lg shadow-lg border border-[var(--craft-border)] z-20">
            {/* Alignment buttons */}
            <button
              onClick={() => handleAlignmentChange('left')}
              className={cn(
                'p-1.5 rounded hover:bg-craft-hover transition-colors',
                alignment === 'left' && 'bg-[var(--craft-accent-light)] text-[var(--craft-accent)]'
              )}
              title="Align left"
            >
              <AlignLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleAlignmentChange('center')}
              className={cn(
                'p-1.5 rounded hover:bg-craft-hover transition-colors',
                alignment === 'center' && 'bg-[var(--craft-accent-light)] text-[var(--craft-accent)]'
              )}
              title="Align center"
            >
              <AlignCenter className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleAlignmentChange('right')}
              className={cn(
                'p-1.5 rounded hover:bg-craft-hover transition-colors',
                alignment === 'right' && 'bg-[var(--craft-accent-light)] text-[var(--craft-accent)]'
              )}
              title="Align right"
            >
              <AlignRight className="w-4 h-4" />
            </button>

            <div className="w-px h-4 bg-[var(--craft-border)] mx-1" />

            {/* Reset size */}
            <button
              onClick={handleResetSize}
              className="p-1.5 rounded hover:bg-craft-hover transition-colors"
              title="Reset size"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            {/* Delete button */}
            <button
              onClick={handleDelete}
              className="p-1.5 rounded hover:bg-red-100 text-red-500 transition-colors"
              title="Delete image"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Size indicator */}
        {(showControls || selected) && width && height && (
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-craft-secondary bg-[color:var(--craft-bg-card)] px-2 py-0.5 rounded shadow-sm border border-[var(--craft-border)]">
            {Math.round(width)} × {Math.round(height)}
          </div>
        )}
      </div>
    </NodeViewWrapper>
  )
}

// Create the resizable image extension
export const ResizableImage = Node.create({
  name: 'image',

  group: 'block',

  atom: true,

  draggable: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      alt: {
        default: null,
      },
      title: {
        default: null,
      },
      width: {
        default: null,
        parseHTML: element => {
          const width = element.getAttribute('width') || element.style.width
          return width ? parseInt(width, 10) : null
        },
        renderHTML: attributes => {
          if (!attributes.width) return {}
          return { width: attributes.width }
        },
      },
      height: {
        default: null,
        parseHTML: element => {
          const height = element.getAttribute('height') || element.style.height
          return height ? parseInt(height, 10) : null
        },
        renderHTML: attributes => {
          if (!attributes.height) return {}
          return { height: attributes.height }
        },
      },
      alignment: {
        default: 'center',
        parseHTML: element => element.getAttribute('data-alignment') || 'center',
        renderHTML: attributes => {
          return { 'data-alignment': attributes.alignment }
        },
      },
      'data-upload-status': {
        default: null,
        parseHTML: element => element.getAttribute('data-upload-status'),
        renderHTML: attributes => {
          if (!attributes['data-upload-status']) return {}
          return { 'data-upload-status': attributes['data-upload-status'] }
        },
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'img[src]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const alignment = (HTMLAttributes['data-alignment'] || 'center') as ImageAlignment
    const alignmentClasses: Record<ImageAlignment, string> = {
      left: 'ml-0 mr-auto',
      center: 'mx-auto',
      right: 'ml-auto mr-0',
    }
    const alignmentClass = alignmentClasses[alignment] || 'mx-auto'

    return ['img', mergeAttributes(HTMLAttributes, {
      class: `rounded-lg max-w-full h-auto block ${alignmentClass}`,
    })]
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageComponent)
  },
})

export default ResizableImage

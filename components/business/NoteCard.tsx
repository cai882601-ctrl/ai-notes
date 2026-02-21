'use client'

import { memo, useMemo, useState, useRef, DragEvent, MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { useTouchDevice } from '@/lib/hooks/use-touch-device'
import { MoreHorizontal, Trash2, Star, Folder } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SearchHighlight } from './SearchHighlight'
import { TagBadge } from './TagBadge'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/lib/utils'
import type { Tag } from '@/lib/database.types'

// 5 hover animation types
type HoverAnimationType = 0 | 1 | 2 | 3 | 4

// Get hover animation config based on type
function getHoverAnimation(animationType: HoverAnimationType) {
  const springTransition = { type: 'spring' as const, stiffness: 400, damping: 15 }

  switch (animationType) {
    // Type 0: Tilt - slight rotation on hover
    case 0:
      return {
        hover: { rotate: 3, y: -6, transition: { ...springTransition } },
        tap: { rotate: 1, y: -2, scale: 0.98 },
      }
    // Type 1: Float - lift up with enhanced shadow
    case 1:
      return {
        hover: { y: -10, scale: 1.02, transition: { ...springTransition, stiffness: 300, damping: 20 } },
        tap: { y: -4, scale: 0.98 },
      }
    // Type 2: Scale - subtle zoom with slight rotation
    case 2:
      return {
        hover: { scale: 1.06, rotate: -1, transition: { ...springTransition, stiffness: 350, damping: 18 } },
        tap: { scale: 0.98 },
      }
    // Type 3: 3D Tilt - rotation in 3D space
    case 3:
      return {
        hover: { rotateY: 8, rotateX: -4, y: -4, transition: { ...springTransition, damping: 20 } },
        tap: { rotateY: 2, y: -2, scale: 0.98 },
      }
    // Type 4: Bounce - gentle bounce effect
    case 4:
      return {
        hover: { y: -8, scale: 1.03, transition: { ...springTransition, stiffness: 500, damping: 12, mass: 0.8 } },
        tap: { y: -2, scale: 0.96 },
      }
    default:
      return {
        hover: { y: -6, transition: { ...springTransition, stiffness: 300, damping: 20 } },
        tap: { y: -2, scale: 0.98 },
      }
  }
}

type ViewMode = 'grid' | 'list' | 'columns'

interface NoteCardProps {
  id: string
  title: string
  content: string
  updatedAt: Date | string
  tags?: Tag[]
  searchQuery?: string
  viewMode?: ViewMode
  isStarred?: boolean
  folderName?: string
  onClick?: () => void
  onDelete?: () => void
  onToggleStar?: () => void
  showDelete?: boolean
  className?: string
  // Drag and drop support
  draggable?: boolean
  onDragStart?: (e: DragEvent<HTMLElement>, noteId: string) => void
  onDragEnd?: (e: DragEvent<HTMLElement>) => void
  // Tag display customization
  tagMaxWidth?: number // Max width for tag badges (default: 72)
}

// Craft.do style background colors - solid pastels
const cardBackgrounds = [
  'bg-sky-100', // Light blue
  'bg-amber-50', // Cream/beige
  'bg-rose-100', // Pink
  'bg-emerald-50', // Mint
  'bg-violet-100', // Lavender
  'bg-yellow-50', // Warm yellow
]

// Memoized to prevent re-renders when parent state changes
export const NoteCard = memo(function NoteCard({
  id,
  title,
  content,
  updatedAt,
  tags = [],
  searchQuery = '',
  viewMode = 'grid',
  isStarred = false,
  folderName,
  onClick,
  onDelete,
  onToggleStar,
  showDelete = true,
  className,
  draggable = false,
  onDragStart,
  onDragEnd,
  tagMaxWidth = 72, // Default tag width, can be customized
}: NoteCardProps) {
  const [isDragging, setIsDragging] = useState(false)
  const draggedRef = useRef(false)
  const isTouchDevice = useTouchDevice()
  // Touch device: show actions on tap, hide on second tap or blur
  const [showTouchActions, setShowTouchActions] = useState(false)

  // Get consistent background and animation type based on note id
  const { cardBg, hoverAnimationType } = useMemo(() => {
    const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return {
      cardBg: cardBackgrounds[hash % cardBackgrounds.length],
      hoverAnimationType: (hash % 5) as HoverAnimationType
    }
  }, [id])

  // Get hover animation config
  const hoverAnimation = getHoverAnimation(hoverAnimationType)

  // Drag handlers
  const handleDragStart = (e: DragEvent<HTMLElement>) => {
    setIsDragging(true)
    draggedRef.current = true
    e.dataTransfer.setData('text/plain', id)
    e.dataTransfer.setData('application/x-note-id', id)
    e.dataTransfer.effectAllowed = 'move'

    // Create custom drag image - small pill with document icon and title
    const dragImage = document.createElement('div')
    dragImage.style.cssText = 'position: fixed; top: -1000px; left: -1000px; display: flex; align-items: center; gap: 8px; padding: 8px 12px; background: white; border-radius: 9999px; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05); border: 1px solid #e5e7eb; font-size: 14px; font-weight: 500; color: #374151; max-width: 200px; white-space: nowrap;'
    dragImage.innerHTML = `
      <svg style="width: 16px; height: 16px; color: #3b82f6; flex-shrink: 0;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
      </svg>
      <span style="overflow: hidden; text-overflow: ellipsis;">${title || 'Untitled'}</span>
    `
    document.body.appendChild(dragImage)

    // Force browser to compute layout before setting drag image
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    dragImage.offsetWidth

    // Set the custom drag image (centered)
    e.dataTransfer.setDragImage(dragImage, dragImage.offsetWidth / 2, dragImage.offsetHeight / 2)

    // Remove the element after drag starts
    requestAnimationFrame(() => {
      if (dragImage.parentNode) {
        document.body.removeChild(dragImage)
      }
    })

    onDragStart?.(e, id)
  }

  const handleDragEnd = (e: DragEvent<HTMLElement>) => {
    setIsDragging(false)
    // Keep draggedRef true briefly to prevent click after drag
    setTimeout(() => {
      draggedRef.current = false
    }, 100)
    onDragEnd?.(e)
  }

  // Click handler that prevents navigation after drag
  // On touch devices: first tap shows actions, second tap navigates
  const handleClick = (e: MouseEvent) => {
    if (draggedRef.current) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    if (isTouchDevice && !showTouchActions) {
      e.preventDefault()
      setShowTouchActions(true)
      return
    }
    onClick?.()
  }

  // Hide touch actions when clicking elsewhere (blur equivalent)
  const handleBlur = () => {
    if (isTouchDevice) {
      // Delay to allow button clicks to register
      setTimeout(() => setShowTouchActions(false), 200)
    }
  }

  // Generate summary (remove all Markdown syntax for clean text preview)
  const summary = content
    // Remove code blocks (```code```)
    .replace(/```[\s\S]*?```/g, '')
    // Remove inline code (`code`)
    .replace(/`[^`]+`/g, '')
    // Remove images ![alt](url)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    // Remove links but keep text [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    // Remove headers (# ## ### etc)
    .replace(/^#{1,6}\s+/gm, '')
    // Remove bold/italic markers
    .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, '$1')
    // Remove blockquotes
    .replace(/^>\s+/gm, '')
    // Remove horizontal rules
    .replace(/^[-*_]{3,}\s*$/gm, '')
    // Remove list markers (-, *, 1.)
    .replace(/^[\s]*[-*+]\s+/gm, '')
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Remove HTML tags
    .replace(/<[^>]+>/g, '')
    // Remove remaining special characters
    .replace(/[#*`\[\]]/g, '')
    // Normalize whitespace
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const date = typeof updatedAt === 'string' ? new Date(updatedAt) : updatedAt

  // List view - horizontal layout
  if (viewMode === 'list') {
    return (
      <article
        role="article"
        aria-label={`Note: ${title}`}
        tabIndex={0}
        draggable={draggable}
        onDragStart={draggable ? handleDragStart : undefined}
        onDragEnd={draggable ? handleDragEnd : undefined}
        className={cn(
          'cursor-pointer relative group',
          'bg-[color:var(--craft-bg-card)] rounded-xl',
          'hover:bg-craft-hover transition-colors duration-200',
          'focus-visible:ring-2 focus-visible:ring-[var(--craft-accent)] focus-visible:outline-none',
          isDragging && 'opacity-50 ring-2 ring-[var(--craft-accent)]/50',
          draggable && 'cursor-grab active:cursor-grabbing',
          className
        )}
        onClick={handleClick}
        onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      >
        <div className="flex items-center gap-4 px-3 py-2.5">
          {/* Mini thumbnail */}
          <div className={cn('w-10 h-10 rounded-lg shrink-0', cardBg)} />

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-craft-primary truncate">
              {searchQuery ? (
                <SearchHighlight text={title || 'Untitled'} query={searchQuery} maxLength={100} />
              ) : (
                title || 'Untitled'
              )}
            </h3>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-craft-muted">
              {folderName && (
                <>
                  <Folder className="h-3 w-3" />
                  <span>{folderName}</span>
                  <span>•</span>
                </>
              )}
              <span>{formatRelativeTime(date)}</span>
              {/* Tags in list view */}
              {tags.length > 0 && (
                <>
                  <span>•</span>
                  <div className="flex items-center gap-1 overflow-hidden">
                    {tags.slice(0, 2).map(tag => (
                      <TagBadge key={tag.id} name={tag.name} color={tag.color} size="sm" />
                    ))}
                    {tags.length > 2 && (
                      <span className="text-[10px] text-craft-muted">+{tags.length - 2}</span>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Actions */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-4 w-4 text-craft-muted" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onToggleStar && (
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onToggleStar(); }}>
                  <Star className={cn("h-4 w-4 mr-2", isStarred && "fill-yellow-400 text-yellow-400")} />
                  {isStarred ? 'Unstar' : 'Star'}
                </DropdownMenuItem>
              )}
              {showDelete && onDelete && (
                <DropdownMenuItem
                  onClick={(e) => { e.stopPropagation(); onDelete(); }}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </article>
    )
  }

  // Grid view - Craft.do style card with 5 hover animation variants
  // Structure: wrapper (drag) + static colored card + animated white document
  return (
    <div
      draggable={draggable}
      onDragStart={draggable ? handleDragStart : undefined}
      onDragEnd={draggable ? handleDragEnd : undefined}
      className={cn(
        'cursor-pointer group',
        isDragging && 'opacity-50',
        draggable && 'cursor-grab active:cursor-grabbing',
        className
      )}
      style={{ perspective: '1000px' }}
    >
      {/* Card with colored background - STATIC, no animation */}
      <article
        role="article"
        aria-label={`Note: ${title}`}
        tabIndex={0}
        onClick={handleClick}
        onBlur={handleBlur}
        onKeyDown={(e) => { if (e.key === 'Enter') onClick?.() }}
        className={cn(
          'relative rounded-xl overflow-hidden',
          cardBg,
          'focus-visible:ring-2 focus-visible:ring-[var(--craft-accent)] focus-visible:outline-none'
        )}
      >
        {/* Inner white document page - ANIMATED on hover (disabled on touch devices) */}
        <motion.div
          className="m-2 bg-[color:var(--craft-bg-card)] rounded-lg shadow-sm overflow-hidden"
          whileHover={isTouchDevice ? undefined : hoverAnimation.hover}
          whileTap={hoverAnimation.tap}
        >
          {/* Document content preview */}
          <div className="aspect-[5/4] p-3 overflow-hidden">
            {/* Title inside the white page */}
            <h3 className="font-semibold text-[13px] text-craft-primary leading-tight mb-2 line-clamp-2">
              {searchQuery ? (
                <SearchHighlight text={title || 'Untitled'} query={searchQuery} />
              ) : (
                title || 'Untitled'
              )}
            </h3>

            {/* Content preview - scaled down to look like document */}
            <div className="text-[10px] text-craft-secondary leading-relaxed space-y-1">
              {summary ? (
                <>
                  <p className="line-clamp-3">{summary.slice(0, 100)}</p>
                  {summary.length > 100 && (
                    <p className="line-clamp-2 text-craft-muted">{summary.slice(100, 200)}</p>
                  )}
                  {summary.length > 200 && (
                    <p className="line-clamp-2 text-craft-muted">{summary.slice(200, 280)}</p>
                  )}
                </>
              ) : (
                // Empty document skeleton
                <div className="space-y-2 pt-1">
                  <div className="h-1.5 bg-[color:var(--craft-bg-secondary)] rounded w-full" />
                  <div className="h-1.5 bg-[color:var(--craft-bg-secondary)] rounded w-[90%]" />
                  <div className="h-1.5 bg-[color:var(--craft-bg-card)] rounded w-[85%]" />
                  <div className="h-1.5 bg-[color:var(--craft-bg-card)] rounded w-[70%]" />
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Hover action button - top right ... menu (touch: show on tap, PC: show on hover) */}
        <div className={cn(
          "absolute top-3 right-3 transition-opacity duration-150 z-10",
          isTouchDevice
            ? (showTouchActions ? "opacity-100" : "opacity-0")
            : "opacity-0 group-hover:opacity-100"
        )}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 bg-[color:var(--craft-bg-card)]/90 backdrop-blur-sm shadow-sm rounded-md hover:bg-craft-hover"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-3.5 w-3.5 text-craft-secondary" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              {onToggleStar && (
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onToggleStar(); }}>
                  <Star className={cn("h-4 w-4 mr-2", isStarred && "fill-yellow-400 text-yellow-400")} />
                  {isStarred ? 'Unstar' : 'Star'}
                </DropdownMenuItem>
              )}
              {showDelete && onDelete && (
                <DropdownMenuItem
                  onClick={(e) => { e.stopPropagation(); onDelete(); }}
                  className="text-red-600 focus:text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Clickable Star button - top LEFT, always visible when starred, show on hover/tap when not */}
        {onToggleStar && (
          <button
            onClick={(e) => { e.stopPropagation(); onToggleStar(); }}
            className={cn(
              "absolute top-3 left-3 z-10 p-1 rounded-md transition-all duration-150",
              "hover:bg-craft-hover hover:scale-110",
              isStarred
                ? "opacity-100"
                : isTouchDevice
                  ? (showTouchActions ? "opacity-100" : "opacity-0")
                  : "opacity-0 group-hover:opacity-100"
            )}
            aria-label={isStarred ? "Unstar note" : "Star note"}
          >
            <Star
              className={cn(
                "h-4 w-4 drop-shadow-sm transition-colors",
                isStarred
                  ? "text-yellow-500 fill-current"
                  : "text-craft-muted hover:text-yellow-500"
              )}
            />
          </button>
        )}
      </article>

      {/* Meta section - OUTSIDE the card, below - tags LEFT, time RIGHT */}
      <div className="px-1 pt-2 flex items-center justify-between gap-2">
        {/* Tags - left side */}
        <div className="flex items-center gap-1 min-w-0 flex-1 overflow-hidden">
          {tags.length > 0 ? (
            <>
              {tags.slice(0, 2).map(tag => (
                <TagBadge key={tag.id} name={tag.name} color={tag.color} size="sm" maxWidth={tagMaxWidth} />
              ))}
              {tags.length > 2 && (
                <span className="text-[10px] text-craft-muted shrink-0">+{tags.length - 2}</span>
              )}
            </>
          ) : (
            <span className="text-[10px] text-craft-muted italic">No tags</span>
          )}
        </div>
        {/* Time - right side */}
        <div className="flex items-center gap-1 text-[11px] text-craft-muted shrink-0">
          {folderName && (
            <>
              <Folder className="h-3 w-3" />
              <span className="truncate max-w-[60px]">{folderName}</span>
              <span>•</span>
            </>
          )}
          <span>{formatRelativeTime(date)}</span>
        </div>
      </div>
    </div>
  )
})

'use client'

import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface TagBadgeProps {
  name: string
  color?: string
  size?: 'sm' | 'md'
  removable?: boolean
  onRemove?: () => void
  onClick?: () => void
  selected?: boolean
  className?: string
  maxWidth?: number // Max width in pixels for truncation
}

export function TagBadge({
  name,
  color = '#22c55e',
  size = 'sm',
  removable = false,
  onRemove,
  onClick,
  selected = false,
  className,
  maxWidth = 80 // Default max width
}: TagBadgeProps) {
  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation()
    onRemove?.()
  }

  // Check if text needs truncation (rough estimate: 6px per char for small, 8px for medium)
  const charWidth = size === 'sm' ? 6 : 8
  const estimatedWidth = name.length * charWidth + 24 // 24px for padding and dot
  const needsTruncation = estimatedWidth > maxWidth

  const badge = (
    <span
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-medium transition-all',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        onClick && 'cursor-pointer hover:opacity-80',
        selected && 'ring-2 ring-offset-1 ring-offset-background',
        className
      )}
      style={{
        backgroundColor: `${color}20`,
        color: color,
        borderColor: selected ? color : 'transparent',
        ...(selected && { ringColor: color }),
        maxWidth: `${maxWidth}px`
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: color }}
      />
      <span className="truncate">{name}</span>
      {removable && (
        <button
          onClick={handleRemove}
          className="ml-0.5 rounded-full p-0.5 hover:bg-black/10 transition-colors shrink-0"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  )

  // Wrap with tooltip if text is truncated
  if (needsTruncation) {
    return (
      <TooltipProvider delayDuration={300}>
        <Tooltip>
          <TooltipTrigger asChild>
            {badge}
          </TooltipTrigger>
          <TooltipContent side="top" className="text-xs">
            {name}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  return badge
}

'use client'

import Link from 'next/link'
import { Link2, MoreHorizontal } from 'lucide-react'
import type { Note } from '@/lib/database.types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface SubpageCardsProps {
  notes: Note[]
  className?: string
}

// Document icon with content lines (Craft style)
function DocumentLinesIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Document outline */}
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      {/* Content lines */}
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="14" y2="17" />
    </svg>
  )
}

// Extract content preview from note content (plain text summary)
function extractContentPreview(content: string | null, maxLength: number = 60): string {
  if (!content) return ''

  // Remove HTML tags and get plain text
  const plainText = content
    .replace(/<[^>]*>/g, ' ')  // Remove HTML tags
    .replace(/&nbsp;/g, ' ')   // Replace nbsp
    .replace(/\s+/g, ' ')      // Normalize whitespace
    .trim()

  if (!plainText) return ''

  // Truncate with ellipsis
  if (plainText.length <= maxLength) return plainText
  return plainText.slice(0, maxLength).trim() + '…'
}

export function SubpageCards({ notes, className }: SubpageCardsProps) {
  const handleCopyLink = async (e: React.MouseEvent, noteId: string) => {
    e.preventDefault()
    e.stopPropagation()
    const shareUrl = `${window.location.origin}/note/${noteId}`
    try {
      await navigator.clipboard.writeText(shareUrl)
    } catch {
      prompt('Copy this link:', shareUrl)
    }
  }

  if (notes.length === 0) return null

  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-xs font-medium text-craft-muted uppercase tracking-wide px-1">
        Subpages
      </p>
      <div className="space-y-2">
        {notes.map((note) => {
          const preview = extractContentPreview(note.content)

          return (
            <Link
              key={note.id}
              href={`/note/${note.id}`}
              className={cn(
                'group flex items-center gap-3 rounded-2xl border border-[var(--craft-border)]',
                'bg-[color:var(--craft-bg-card)]/80 px-4 py-3',
                // Hover: background darkens, subtle lift
                'hover:bg-[color:var(--craft-bg-card)] hover:shadow-md hover:-translate-y-0.5',
                // Focus: visible ring
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--craft-accent)] focus-visible:ring-offset-2',
                // Smooth transitions (explicit properties, not 'all')
                'transition-[background-color,box-shadow,transform] duration-200 ease-out'
              )}
            >
              {/* Icon - Document with lines (Craft style) */}
              <div className="h-9 w-9 rounded-xl bg-[color:var(--craft-bg-secondary)]/80 border border-[var(--craft-border)] flex items-center justify-center text-craft-secondary shrink-0">
                <DocumentLinesIcon className="h-4 w-4" />
              </div>

              {/* Title and content preview */}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-craft-primary truncate">
                  {note.title || 'Untitled'}
                </p>
                <p className="text-xs text-craft-muted truncate">
                  {preview || 'Empty page'}
                </p>
              </div>

              {/* More menu - stopPropagation to prevent navigation */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    onClick={(e) => e.preventDefault()}
                    aria-label="Subpage actions"
                    className={cn(
                      'h-8 w-8 rounded-lg flex items-center justify-center shrink-0',
                      'text-craft-muted hover:text-craft-primary hover:bg-craft-hover',
                      'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
                      'transition-opacity duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--craft-accent)]'
                    )}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem onSelect={(e) => handleCopyLink(e as unknown as React.MouseEvent, note.id)}>
                    <Link2 className="mr-2 h-4 w-4" />
                    Copy link
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

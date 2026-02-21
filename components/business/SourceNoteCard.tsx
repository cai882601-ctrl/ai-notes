'use client'

import { FileText, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SourceNote {
  noteId: string
  title: string
  excerpt: string
  similarity: number
  updatedAt: string
}

interface SourceNoteCardProps {
  source: SourceNote
  onClick?: () => void
  className?: string
}

export function SourceNoteCard({ source, onClick, className }: SourceNoteCardProps) {
  const similarityPercent = Math.round(source.similarity * 100)

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left p-3 rounded-lg border border-border/50',
        'bg-muted/30 hover:bg-muted/50 transition-colors',
        'group cursor-pointer',
        className
      )}
    >
      <div className="flex items-start gap-2">
        <FileText className="h-4 w-4 mt-0.5 text-primary shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-sm truncate flex-1">
              {source.title || 'Untitled'}
            </h4>
            <span className="text-xs text-muted-foreground shrink-0">
              {similarityPercent}% match
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {source.excerpt}
          </p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-muted-foreground/70">
              {new Date(source.updatedAt).toLocaleDateString()}
            </span>
            <span className="text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              View <ExternalLink className="h-3 w-3" />
            </span>
          </div>
        </div>
      </div>
    </button>
  )
}

interface SourceNotesListProps {
  sources: SourceNote[]
  onNoteClick?: (noteId: string) => void
  className?: string
}

export function SourceNotesList({ sources, onNoteClick, className }: SourceNotesListProps) {
  if (sources.length === 0) return null

  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-xs text-muted-foreground font-medium">
        Sources ({sources.length} notes)
      </p>
      {sources.map((source) => (
        <SourceNoteCard
          key={source.noteId}
          source={source}
          onClick={() => onNoteClick?.(source.noteId)}
        />
      ))}
    </div>
  )
}

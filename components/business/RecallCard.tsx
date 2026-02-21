'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Clock, CheckCircle, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface RecallNoteData {
  id: string
  title: string
  excerpt: string
  recallScore: number
  daysSinceViewed: number
  formattedTime: string
  viewCount: number
}

interface RecallCardProps {
  note: RecallNoteData
  onMarkReviewed?: (noteId: string) => void
  className?: string
}

export function RecallCard({ note, onMarkReviewed, className }: RecallCardProps) {
  const router = useRouter()
  const [isMarking, setIsMarking] = useState(false)
  const [isMarked, setIsMarked] = useState(false)

  const handleMarkReviewed = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isMarking || isMarked) return

    setIsMarking(true)
    try {
      const response = await fetch('/api/recall/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noteId: note.id }),
      })

      if (response.ok) {
        setIsMarked(true)
        onMarkReviewed?.(note.id)
      }
    } catch (error) {
      console.error('Failed to mark as reviewed:', error)
    } finally {
      setIsMarking(false)
    }
  }

  const handleCardClick = () => {
    router.push(`/note/${note.id}`)
  }

  return (
    <div
      onClick={handleCardClick}
      className={cn(
        'group relative p-4 rounded-xl border border-border/50 cursor-pointer',
        'bg-gradient-to-br from-muted/30 to-muted/10',
        'hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5',
        'transition-all duration-300',
        isMarked && 'opacity-60',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
          <FileText className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm truncate group-hover:text-primary transition-colors">
            {note.title}
          </h3>
          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>{note.formattedTime}</span>
          </div>
        </div>
      </div>

      {/* Excerpt */}
      <p className="text-xs text-muted-foreground line-clamp-2 mb-4">
        {note.excerpt || 'No content preview available'}
      </p>

      {/* Action */}
      <div className="flex items-center justify-between">
        {isMarked ? (
          <span className="flex items-center gap-1 text-xs text-green-500">
            <CheckCircle className="h-3 w-3" />
            Reviewed
          </span>
        ) : (
          <button
            onClick={handleMarkReviewed}
            disabled={isMarking}
            className={cn(
              'flex items-center gap-1 text-xs px-2 py-1 rounded-md',
              'text-muted-foreground hover:text-foreground hover:bg-muted/50',
              'transition-colors',
              isMarking && 'opacity-50 cursor-not-allowed'
            )}
          >
            <CheckCircle className="h-3 w-3" />
            {isMarking ? 'Marking...' : 'Mark reviewed'}
          </button>
        )}
        <span className="flex items-center gap-1 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
          View <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </div>
  )
}

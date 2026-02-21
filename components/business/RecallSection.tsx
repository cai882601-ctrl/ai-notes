'use client'

import { useState, useEffect, useCallback, memo } from 'react'
import { useRouter } from 'next/navigation'
import { Brain, RefreshCw, ChevronDown, ChevronUp, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { NoteCard } from './NoteCard'
import { cn } from '@/lib/utils'

interface RecallNote {
  id: string
  title: string
  content: string
  excerpt: string
  recallScore: number
  daysSinceViewed: number
  formattedTime: string
  viewCount: number
  updated_at?: string
}

interface RecallSectionProps {
  className?: string
}

// Memoized to prevent re-renders when parent dashboard state changes
export const RecallSection = memo(function RecallSection({ className }: RecallSectionProps) {
  const router = useRouter()
  const [notes, setNotes] = useState<RecallNote[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRecallNotes = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true)
    } else {
      setIsLoading(true)
    }
    setError(null)

    try {
      const response = await fetch('/api/recall?limit=5')
      if (!response.ok) {
        throw new Error('Failed to fetch recall notes')
      }
      const data = await response.json()
      setNotes(data.notes || [])
    } catch (err) {
      console.error('[RecallSection] Error:', err)
      setError(err instanceof Error ? err.message : 'Failed to load')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchRecallNotes()
  }, [fetchRecallNotes])

  const handleRefresh = () => {
    fetchRecallNotes(true)
  }

  const handleMarkReviewed = async (noteId: string) => {
    try {
      await fetch('/api/recall/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noteId }),
      })
      setNotes(prev => prev.filter(n => n.id !== noteId))
    } catch (error) {
      console.error('Failed to mark as reviewed:', error)
    }
  }

  // Don't show section if no notes
  if (!isLoading && notes.length === 0) {
    return null
  }

  return (
    <div className={cn('mb-4', className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex items-center gap-2 text-sm font-medium text-craft-primary hover:text-craft-primary transition-colors"
        >
          <div className="p-1 rounded-md bg-[var(--craft-accent-light)]">
            <Brain className="h-3.5 w-3.5 text-[var(--craft-accent)]" />
          </div>
          <span>Today&apos;s Recall</span>
          <Sparkles className="h-3 w-3 text-[var(--craft-accent)]" />
          {isCollapsed ? (
            <ChevronDown className="h-3.5 w-3.5 text-craft-muted" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 text-craft-muted" />
          )}
        </button>

        {!isCollapsed && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="h-7 w-7 p-0 text-craft-muted hover:text-craft-secondary"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')} />
          </Button>
        )}
      </div>

      {/* Content - uses same NoteCard grid as main content */}
      {!isCollapsed && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {isLoading ? (
            // Loading skeletons matching NoteCard style
            <>
              {[1, 2, 3, 4, 5].map((i) => (
                <RecallCardSkeleton key={i} />
              ))}
            </>
          ) : error ? (
            <div className="col-span-full text-center py-6 text-craft-muted text-sm">
              {error}
            </div>
          ) : (
            notes.map(note => (
              <NoteCard
                key={note.id}
                id={note.id}
                title={note.title}
                content={note.content || note.excerpt || ''}
                updatedAt={note.updated_at || note.formattedTime}
                viewMode="grid"
                onClick={() => router.push(`/note/${note.id}`)}
                onDelete={() => handleMarkReviewed(note.id)}
                showDelete={false}
              />
            ))
          )}
        </div>
      )}
    </div>
  )
})

function RecallCardSkeleton() {
  return (
    <div className="bg-gradient-to-b from-[color:var(--craft-bg-secondary)] to-[color:var(--craft-bg-card)] rounded-xl overflow-hidden">
      <div className="aspect-[4/5] p-4">
        <div className="h-full bg-[color:var(--craft-bg-card)]/90 rounded-lg p-3">
          <Skeleton className="h-4 w-3/4 mb-3" />
          <Skeleton className="h-2 w-full mb-2" />
          <Skeleton className="h-2 w-5/6 mb-2" />
          <Skeleton className="h-2 w-4/6" />
        </div>
      </div>
      <div className="px-3 py-2.5 bg-[color:var(--craft-bg-card)]">
        <Skeleton className="h-3 w-2/3 mb-1" />
        <Skeleton className="h-2 w-1/3" />
      </div>
    </div>
  )
}

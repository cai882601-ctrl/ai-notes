'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, RotateCcw, AlertTriangle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'

interface TrashedNote {
  id: string
  title: string
  updated_at: string | null
  deleted_at: string | null
}

export default function TrashPage() {
  const router = useRouter()
  const [notes, setNotes] = useState<TrashedNote[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [restoringIds, setRestoringIds] = useState<Set<string>>(new Set())
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set())
  const [isEmptying, setIsEmptying] = useState(false)

  const fetchTrash = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/notes/trash')
      if (res.ok) {
        const data = await res.json()
        setNotes(data.notes || [])
      }
    } catch (error) {
      console.error('Failed to fetch trash:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTrash()
  }, [])

  const handleRestore = async (noteId: string) => {
    setRestoringIds(prev => new Set(prev).add(noteId))
    try {
      const res = await fetch('/api/notes/trash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noteId }),
      })
      if (res.ok) {
        setNotes(prev => prev.filter(n => n.id !== noteId))
        toast.success('Note restored')
      } else {
        toast.error('Failed to restore note')
      }
    } catch {
      toast.error('Failed to restore note')
    } finally {
      setRestoringIds(prev => {
        const next = new Set(prev)
        next.delete(noteId)
        return next
      })
    }
  }

  const handlePermanentDelete = async (noteId: string) => {
    if (!confirm('Permanently delete this note? This cannot be undone.')) return

    setDeletingIds(prev => new Set(prev).add(noteId))
    try {
      const res = await fetch(`/api/notes/${noteId}/trash`, { method: 'DELETE' })
      if (res.ok) {
        setNotes(prev => prev.filter(n => n.id !== noteId))
        toast.success('Note permanently deleted')
      } else {
        toast.error('Failed to delete note')
      }
    } catch {
      toast.error('Failed to delete note')
    } finally {
      setDeletingIds(prev => {
        const next = new Set(prev)
        next.delete(noteId)
        return next
      })
    }
  }

  const handleEmptyTrash = async () => {
    if (!confirm(`Permanently delete all ${notes.length} notes in trash? This cannot be undone.`)) return

    setIsEmptying(true)
    try {
      const res = await fetch('/api/notes/trash', { method: 'DELETE' })
      if (res.ok) {
        setNotes([])
        toast.success('Trash emptied')
      } else {
        toast.error('Failed to empty trash')
      }
    } catch {
      toast.error('Failed to empty trash')
    } finally {
      setIsEmptying(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Trash2 className="h-6 w-6 text-craft-muted" />
          <h1 className="text-2xl font-semibold text-craft-primary">Trash</h1>
          {notes.length > 0 && (
            <span className="text-sm text-craft-muted bg-craft-hover px-2 py-0.5 rounded-full">
              {notes.length}
            </span>
          )}
        </div>
        {notes.length > 0 && (
          <Button
            variant="destructive"
            size="sm"
            onClick={handleEmptyTrash}
            disabled={isEmptying}
          >
            {isEmptying ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4 mr-2" />
            )}
            Empty Trash
          </Button>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-craft-hover animate-pulse" />
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="text-center py-20">
          <Trash2 className="h-12 w-12 text-craft-muted mx-auto mb-4 opacity-50" />
          <h2 className="text-lg font-medium text-craft-secondary mb-1">Trash is empty</h2>
          <p className="text-sm text-craft-muted">Deleted notes will appear here</p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-4 py-2 text-xs text-craft-muted">
            <AlertTriangle className="h-3 w-3" />
            Notes in trash are automatically deleted after 30 days
          </div>
          {notes.map((note) => (
            <div
              key={note.id}
              className={cn(
                'flex items-center gap-4 px-4 py-3 rounded-xl',
                'bg-[color:var(--craft-bg-card)] border border-[var(--craft-border)]',
                'hover:shadow-sm transition-all'
              )}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-craft-primary truncate">
                  {note.title || 'Untitled'}
                </p>
                <p className="text-xs text-craft-muted mt-0.5">
                  Deleted {note.deleted_at
                    ? formatDistanceToNow(new Date(note.deleted_at), { addSuffix: true })
                    : 'recently'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRestore(note.id)}
                  disabled={restoringIds.has(note.id)}
                  className="h-8"
                >
                  {restoringIds.has(note.id) ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="h-3.5 w-3.5 mr-1" />
                  )}
                  Restore
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePermanentDelete(note.id)}
                  disabled={deletingIds.has(note.id)}
                  className="h-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                >
                  {deletingIds.has(note.id) ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                  )}
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

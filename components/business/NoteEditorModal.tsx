'use client'

import { useEffect, useState, useCallback, Suspense, useRef } from 'react'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Check,
  Loader2,
  Star,
  Trash2,
  Maximize2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { TagInput } from '@/components/business/TagInput'
import { cn } from '@/lib/utils'
import { useNotesStore } from '@/lib/store/notes-store'
import { getNote as fetchNoteFromServer } from '@/lib/notes/actions'
import type { Note, Tag } from '@/lib/database.types'

// Lazy load TiptapEditor
const TiptapEditor = dynamic(
  () => import('@/components/business/TiptapEditor').then(mod => mod.TiptapEditor),
  { ssr: false }
)

// Editor skeleton
function EditorSkeleton() {
  return (
    <div className="w-full space-y-4 p-4">
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-4 w-full" />
    </div>
  )
}

interface NoteEditorModalProps {
  noteId: string | null
  isOpen: boolean
  onClose: () => void
  onNoteUpdated?: () => void
  onOpenFullPage?: (noteId: string) => void
  onDelete?: (noteId: string) => void
}

export function NoteEditorModal({
  noteId,
  isOpen,
  onClose,
  onNoteUpdated,
  onOpenFullPage,
  onDelete,
}: NoteEditorModalProps) {
  const { getNote, updateNote } = useNotesStore()

  const [note, setNote] = useState<Note | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [tags, setTags] = useState<Tag[]>([])
  const [isStarred, setIsStarred] = useState(false)
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Load note when modal opens
  useEffect(() => {
    if (!isOpen || !noteId) return

    const loadNote = async () => {
      setIsLoading(true)
      setLoadError(null)

      // First check store
      const storeNote = getNote(noteId)
      if (storeNote) {
        setNote(storeNote)
        setTitle(storeNote.title)
        setContent(storeNote.content || '')
        setIsStarred(storeNote.is_starred || false)
        setHasUnsavedChanges(false)
        setIsLoading(false)
        return
      }

      // Fetch from server
      const result = await fetchNoteFromServer(noteId)
      if (result.success && result.data) {
        setNote(result.data)
        setTitle(result.data.title)
        setContent(result.data.content || '')
        setIsStarred(result.data.is_starred || false)
        setHasUnsavedChanges(false)
      } else {
        setLoadError(!result.success ? result.error : 'Note not found')
      }
      setIsLoading(false)
    }

    loadNote()
  }, [noteId, isOpen, getNote])

  // Load tags for note
  useEffect(() => {
    if (!note) return

    const fetchTags = async () => {
      try {
        const response = await fetch(`/api/notes/${note.id}/tags`)
        if (response.ok) {
          const data = await response.json()
          setTags(data.tags || [])
        }
      } catch (error) {
        console.error('Failed to fetch tags:', error)
      }
    }

    fetchTags()
  }, [note?.id])

  // Track view for Smart Recall
  useEffect(() => {
    if (note && !isLoading) {
      fetch('/api/recall/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noteId: note.id }),
      }).catch(() => {})
    }
  }, [note?.id, isLoading])

  // Auto-save
  const saveNote = useCallback(async () => {
    if (!note) return
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
      saveTimeoutRef.current = null
    }

    setIsSaving(true)
    const success = await updateNote(note.id, { title: title || 'Untitled', content })

    setIsSaving(false)
    if (success) {
      setLastSaved(new Date())
      setHasUnsavedChanges(false)
      setNote(prev => prev ? {
        ...prev,
        title: title || 'Untitled',
        content,
        updated_at: new Date().toISOString(),
      } : null)
      onNoteUpdated?.()
    }
  }, [note, title, content, updateNote, onNoteUpdated, saveTimeoutRef])

  const handleEditorBlur = useCallback(() => {
    if (hasUnsavedChanges) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
        saveTimeoutRef.current = null
      }
      saveNote()
    }
  }, [hasUnsavedChanges, saveNote, saveTimeoutRef])

  // Debounced auto-save
  useEffect(() => {
    if (!note) return
    if (title === note.title && content === (note.content || '')) return

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }
    saveTimeoutRef.current = setTimeout(() => {
      saveTimeoutRef.current = null
      saveNote()
    }, 3000)
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
        saveTimeoutRef.current = null
      }
    }
  }, [title, content, note, saveNote, saveTimeoutRef])

  const handleTitleChange = (value: string) => {
    setTitle(value)
    setHasUnsavedChanges(true)
  }

  const handleContentChange = (value: string) => {
    setContent(value)
    setHasUnsavedChanges(true)
  }

  // Handle star toggle
  const handleStarToggle = async () => {
    if (!note) return
    const newStarred = !isStarred
    setIsStarred(newStarred)
    try {
      await fetch(`/api/notes/${note.id}/star`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ starred: newStarred }),
      })
      onNoteUpdated?.()
    } catch {
      setIsStarred(!newStarred)
    }
  }

  // Handle delete
  const handleDelete = async () => {
    if (!note) return
    if (confirm('Are you sure you want to delete this note?')) {
      try {
        await fetch(`/api/notes/${note.id}`, { method: 'DELETE' })
        onDelete?.(note.id)
        onClose()
      } catch (error) {
        console.error('Failed to delete note:', error)
      }
    }
  }

  // Handle close with save check
  const handleClose = async () => {
    if (hasUnsavedChanges) {
      await saveNote()
    }
    onClose()
  }

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, hasUnsavedChanges])

  // Save status indicator
  const saveStatus = isSaving ? (
    <span className="flex items-center gap-1.5 text-craft-muted text-sm">
      <Loader2 className="h-3 w-3 animate-spin" />
      Saving...
    </span>
  ) : hasUnsavedChanges ? (
    <span className="text-craft-muted text-sm">Unsaved changes</span>
  ) : lastSaved ? (
    <span className="flex items-center gap-1.5 text-emerald-500 text-sm">
      <Check className="h-3 w-3" />
      Saved
    </span>
  ) : null

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            className="fixed inset-0 sm:inset-4 lg:inset-8 z-50 flex items-center justify-center pointer-events-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Edit note"
              className="w-full max-w-4xl max-h-full bg-[color:var(--craft-bg-card)] rounded-2xl shadow-2xl overflow-hidden flex flex-col pointer-events-auto"
              style={{ overscrollBehavior: 'contain' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--craft-border)] bg-[color:var(--craft-bg-secondary)]">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {/* Title input */}
                  {isLoading ? (
                    <Skeleton className="h-8 w-64" />
                  ) : (
                    <Input
                      value={title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      onBlur={handleEditorBlur}
                      placeholder="Untitled"
                      aria-label="Note title"
                      className="text-xl font-semibold border-0 bg-transparent focus-visible:ring-0 px-0 h-auto flex-1"
                    />
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Save status */}
                  {saveStatus}

                  {/* Star button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleStarToggle}
                    aria-label={isStarred ? 'Remove from starred' : 'Add to starred'}
                    className="h-8 w-8"
                  >
                    <Star className={cn(
                      "h-4 w-4",
                      isStarred ? "fill-yellow-400 text-yellow-400" : "text-craft-muted"
                    )} />
                  </Button>

                  {/* Open full page */}
                  {onOpenFullPage && note && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onOpenFullPage(note.id)}
                      className="h-8 w-8"
                      title="Open in full page"
                      aria-label="Open in full page"
                    >
                      <Maximize2 className="h-4 w-4 text-craft-muted" />
                    </Button>
                  )}

                  {/* Delete button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleDelete}
                    aria-label="Delete note"
                    className="h-8 w-8 text-craft-muted hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>

                  {/* Close button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleClose}
                    aria-label="Close editor"
                    className="h-8 w-8"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-auto">
                {isLoading ? (
                  <EditorSkeleton />
                ) : loadError ? (
                  <div className="flex items-center justify-center h-64 text-craft-secondary">
                    {loadError}
                  </div>
                ) : (
                  <div className="p-6">
                    {/* Tags */}
                    {note && (
                      <div className="mb-4">
                        <TagInput
                          noteId={note.id}
                          selectedTags={tags}
                          onTagsChange={setTags}
                        />
                      </div>
                    )}

                    {/* Editor */}
                    <div className="min-h-[400px]">
                      <Suspense fallback={<EditorSkeleton />}>
                        <TiptapEditor
                          content={content}
                          onChange={handleContentChange}
                          onBlur={handleEditorBlur}
                          autoFocus
                          placeholder="Start writing..."
                        />
                      </Suspense>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default NoteEditorModal

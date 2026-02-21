'use client'

import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Folder, Inbox, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NoteCard } from './NoteCard'
import { cn } from '@/lib/utils'
import type { Note, Folder as FolderType, Tag } from '@/lib/database.types'

interface FolderModalProps {
  isOpen: boolean
  folder: FolderType | null // null = Unsorted
  notes: Note[]
  noteTags: Record<string, Tag[]>
  onClose: () => void
  onNoteClick: (noteId: string) => void
  onNoteDelete: (noteId: string) => void
  onCreateNote?: () => void
}

export function FolderModal({
  isOpen,
  folder,
  notes,
  noteTags,
  onClose,
  onNoteClick,
  onNoteDelete,
  onCreateNote,
}: FolderModalProps) {
  const isUnsorted = folder === null
  const folderName = isUnsorted ? 'Unsorted' : folder?.name || 'Folder'

  // Sort notes by updated_at
  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => {
      const dateA = a.updated_at ? new Date(a.updated_at).getTime() : 0
      const dateB = b.updated_at ? new Date(b.updated_at).getTime() : 0
      return dateB - dateA
    })
  }, [notes])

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
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={cn(
              'fixed inset-4 sm:inset-8 lg:inset-16 z-50',
              'bg-[color:var(--craft-bg-card)] rounded-2xl shadow-2xl',
              'flex flex-col overflow-hidden'
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--craft-border)]">
              <div className="flex items-center gap-3">
                {isUnsorted ? (
                  <div className="w-10 h-10 rounded-xl bg-[color:var(--craft-bg-secondary)] flex items-center justify-center">
                    <Inbox className="h-5 w-5 text-craft-secondary" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-[var(--craft-accent-light)] flex items-center justify-center">
                    <Folder className="h-5 w-5 text-[var(--craft-accent)]" />
                  </div>
                )}
                <div>
                  <h2 className="text-lg font-semibold text-craft-primary">{folderName}</h2>
                  <p className="text-sm text-craft-secondary">
                    {notes.length} {notes.length === 1 ? 'document' : 'documents'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {onCreateNote && (
                  <Button
                    onClick={onCreateNote}
                    size="sm"
                    className="gap-1"
                  >
                    <Plus className="h-4 w-4" />
                    New Doc
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="h-9 w-9"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Content - Scrollable grid */}
            <div className="flex-1 overflow-y-auto p-6">
              {sortedNotes.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  <AnimatePresence>
                    {sortedNotes.map((note, index) => (
                      <motion.div
                        key={note.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ delay: index * 0.03, duration: 0.2 }}
                      >
                        <NoteCard
                          id={note.id}
                          title={note.title}
                          content={note.content || ''}
                          updatedAt={note.updated_at || new Date().toISOString()}
                          tags={noteTags[note.id] || []}
                          viewMode="grid"
                          onClick={() => onNoteClick(note.id)}
                          onDelete={() => onNoteDelete(note.id)}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                // Empty state
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="mb-4 rounded-full bg-[color:var(--craft-bg-secondary)] p-6">
                    {isUnsorted ? (
                      <Inbox className="h-10 w-10 text-craft-muted" />
                    ) : (
                      <Folder className="h-10 w-10 text-craft-muted" />
                    )}
                  </div>
                  <h3 className="mb-2 text-lg font-medium text-craft-primary">
                    No documents yet
                  </h3>
                  <p className="mb-4 max-w-sm text-sm text-craft-secondary">
                    {isUnsorted
                      ? 'Documents without a folder will appear here'
                      : 'Create a new document in this folder to get started'}
                  </p>
                  {onCreateNote && (
                    <Button onClick={onCreateNote} className="gap-2">
                      <Plus className="h-4 w-4" />
                      Create Document
                    </Button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default FolderModal

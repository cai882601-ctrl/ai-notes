'use client'

import { memo, useMemo, useState, DragEvent } from 'react'
import { Folder, Inbox, FileText } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useTouchDevice } from '@/lib/hooks/use-touch-device'
import type { Note, Folder as FolderType } from '@/lib/database.types'

// Background colors for document thumbnails (matching NoteCard)
const thumbnailBackgrounds = [
  'bg-blue-100',
  'bg-purple-100',
  'bg-sky-100',
  'bg-amber-50',
  'bg-rose-100',
  'bg-emerald-50',
  'bg-violet-100',
  'bg-yellow-50',
]

interface FolderCardProps {
  folder: FolderType | null // null = Unsorted
  notes: Note[]
  isExpanded?: boolean
  onClick?: () => void
  onDrop?: (noteId: string) => void
  className?: string
}

// Get consistent background based on note id
function getNoteBg(noteId: string): string {
  const hash = noteId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return thumbnailBackgrounds[hash % thumbnailBackgrounds.length]
}

// Document thumbnail component for stacked preview
function DocumentThumbnail({
  note,
  index,
  total
}: {
  note: Note
  index: number
  total: number
}) {
  const bg = getNoteBg(note.id)

  // Calculate offset for stacking effect
  const offset = index * 4
  const rotation = (index - Math.floor(total / 2)) * 3
  const zIndex = total - index

  return (
    <div
      className={cn(
        'absolute w-[60px] h-[80px] rounded-lg shadow-sm border border-[var(--craft-border)]',
        'transition-transform duration-200',
        bg
      )}
      style={{
        transform: `translateX(${offset}px) translateY(${offset}px) rotate(${rotation}deg)`,
        zIndex,
      }}
    >
      {/* Mini document preview */}
      <div className="m-1 bg-[color:var(--craft-bg-card)]/90 rounded h-[calc(100%-8px)] p-1.5 overflow-hidden">
        <div className="text-[6px] font-medium text-craft-primary line-clamp-1 mb-1">
          {note.title || 'Untitled'}
        </div>
        <div className="space-y-0.5">
          <div className="h-[3px] bg-[var(--craft-border)] rounded w-full" />
          <div className="h-[3px] bg-[var(--craft-border)] rounded w-[85%]" />
          <div className="h-[3px] bg-[color:var(--craft-bg-secondary)] rounded w-[70%]" />
        </div>
      </div>
    </div>
  )
}

// Empty folder placeholder
function EmptyFolderPreview() {
  return (
    <div className="w-[80px] h-[100px] flex items-center justify-center">
      <div className="w-[60px] h-[80px] rounded-lg border-2 border-dashed border-[var(--craft-border)] flex items-center justify-center bg-[color:var(--craft-bg-secondary)]">
        <FileText className="h-6 w-6 text-craft-muted" />
      </div>
    </div>
  )
}

export const FolderCard = memo(function FolderCard({
  folder,
  notes,
  isExpanded = false,
  onClick,
  onDrop,
  className,
}: FolderCardProps) {
  const isUnsorted = folder === null
  const folderName = isUnsorted ? 'Unsorted' : folder.name
  const noteCount = notes.length
  const [isDragOver, setIsDragOver] = useState(false)
  const isTouchDevice = useTouchDevice()

  // Get top 3 notes for preview
  const previewNotes = useMemo(() => {
    return notes.slice(0, 3)
  }, [notes])

  // Drag event handlers
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false)
    }
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    const noteId = e.dataTransfer.getData('application/x-note-id') || e.dataTransfer.getData('text/plain')
    if (noteId && onDrop) {
      onDrop(noteId)
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={isTouchDevice ? undefined : { scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.() } }}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'group cursor-pointer rounded-2xl p-4',
        'bg-[color:var(--craft-bg-card)] border border-[var(--craft-border)]',
        'shadow-sm hover:shadow-md transition-all duration-200',
        'flex flex-col items-center',
        isExpanded && 'ring-2 ring-[var(--craft-accent)]',
        isDragOver && 'ring-2 ring-[var(--craft-accent)]/50 bg-[var(--craft-accent-light)] scale-105',
        className
      )}
    >
      {/* Stacked document preview */}
      <div className="relative w-[80px] h-[100px] mb-3">
        {previewNotes.length > 0 ? (
          previewNotes.map((note, index) => (
            <DocumentThumbnail
              key={note.id}
              note={note}
              index={index}
              total={previewNotes.length}
            />
          ))
        ) : (
          <EmptyFolderPreview />
        )}
      </div>

      {/* Folder icon and name */}
      <div className="flex items-center gap-2 mb-1">
        {isUnsorted ? (
          <Inbox className="h-4 w-4 text-craft-muted" />
        ) : (
          <Folder className="h-4 w-4 text-[var(--craft-accent)]" />
        )}
        <span className="font-medium text-sm text-craft-primary truncate max-w-[120px]">
          {folderName}
        </span>
      </div>

      {/* Document count */}
      <span className="text-xs text-craft-secondary">
        {noteCount} {noteCount === 1 ? 'document' : 'documents'}
      </span>
    </motion.div>
  )
})

export default FolderCard

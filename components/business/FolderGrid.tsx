'use client'

import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, ExternalLink, FilePlus, FolderIcon, ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { FolderCard } from './FolderCard'
import { NoteCard } from './NoteCard'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'
import type { Note, Folder, Tag } from '@/lib/database.types'

// Pill-shaped drop zone with folder name - more intuitive design
function PillDropZone({
  label,
  icon,
  color,
  onDrop
}: {
  label: string
  icon: string
  color: string
  onDrop: (noteId: string) => void
}) {
  const [isDragOver, setIsDragOver] = useState(false)

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
      }}
      onDragEnter={(e) => {
        e.preventDefault()
        setIsDragOver(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsDragOver(false)
        }
      }}
      onDrop={(e) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragOver(false)
        const noteId = e.dataTransfer.getData('application/x-note-id') || e.dataTransfer.getData('text/plain')
        if (noteId) {
          onDrop(noteId)
        }
      }}
      className={cn(
        'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer',
        'border border-transparent',
        isDragOver
          ? 'scale-105 ring-2 ring-[var(--craft-accent)]/40 ring-offset-1 bg-[var(--craft-accent-light)] text-[var(--craft-accent)] border-[var(--craft-accent)]/30'
          : 'hover:scale-102 hover:opacity-80'
      )}
      style={{
        backgroundColor: isDragOver ? undefined : `${color}15`,
        color: isDragOver ? undefined : color,
      }}
    >
      <span>{icon}</span>
      <span className="max-w-[60px] truncate">{label}</span>
    </div>
  )
}

// "More folders" dropdown for overflow
function MoreFoldersDropdown({
  folders,
  currentFolderId,
  onDrop,
  onClose,
}: {
  folders: Folder[]
  currentFolderId: string | null | undefined
  onDrop: (noteId: string, folderId: string) => void
  onClose: () => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Filter out current folder and first 2 folders (already shown as pills)
  const overflowFolders = folders.filter(f => f.id !== currentFolderId).slice(2)
  const overflowCount = overflowFolders.length

  if (overflowCount === 0) return null

  return (
    <div ref={dropdownRef} className="relative">
      {/* Trigger button */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        onDragOver={(e) => {
          e.preventDefault()
          e.dataTransfer.dropEffect = 'move'
        }}
        onDragEnter={(e) => {
          e.preventDefault()
          setIsDragOver(true)
          // Auto-open dropdown when dragging over
          if (timeoutRef.current) clearTimeout(timeoutRef.current)
          timeoutRef.current = setTimeout(() => setIsOpen(true), 200)
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setIsDragOver(false)
            if (timeoutRef.current) clearTimeout(timeoutRef.current)
          }
        }}
        className={cn(
          'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer',
          'border border-transparent',
          isDragOver || isOpen
            ? 'bg-[var(--craft-accent-light)] text-[var(--craft-accent)] border-[var(--craft-accent)]/30'
            : 'bg-[var(--craft-bg-secondary)] text-craft-secondary hover:bg-craft-hover'
        )}
      >
        <MoreHorizontal className="h-3 w-3" />
        <span>+{overflowCount}</span>
      </div>

      {/* Dropdown menu - opens UPWARD to avoid document cards */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-0 mb-2 py-1 bg-[color:var(--craft-bg-card)] rounded-xl shadow-xl border border-[var(--craft-border)] min-w-[140px] z-[60]"
          >
            {overflowFolders.map((folder, idx) => (
              <DropdownFolderItem
                key={folder.id}
                folder={folder}
                color={['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'][(idx + 2) % 4]}
                onDrop={(noteId) => {
                  onDrop(noteId, folder.id)
                  setIsOpen(false)
                  onClose()
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Folder item in dropdown menu
function DropdownFolderItem({
  folder,
  color,
  onDrop,
}: {
  folder: Folder
  color: string
  onDrop: (noteId: string) => void
}) {
  const [isDragOver, setIsDragOver] = useState(false)

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
      }}
      onDragEnter={(e) => {
        e.preventDefault()
        setIsDragOver(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsDragOver(false)
        }
      }}
      onDrop={(e) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragOver(false)
        const noteId = e.dataTransfer.getData('application/x-note-id') || e.dataTransfer.getData('text/plain')
        if (noteId) {
          onDrop(noteId)
        }
      }}
      className={cn(
        'flex items-center gap-2 px-3 py-2 text-sm cursor-pointer transition-colors',
        isDragOver
          ? 'bg-[var(--craft-accent-light)] text-[var(--craft-accent)]'
          : 'text-craft-primary hover:bg-craft-hover'
      )}
    >
      <span style={{ color }}>📁</span>
      <span className="truncate max-w-[100px]">{folder.name}</span>
    </div>
  )
}

// 5 distinct animation types for document cards
type AnimationType = 0 | 1 | 2 | 3 | 4

interface CardAnimation {
  initial: {
    x?: number
    y?: number
    scale?: number
    rotateX?: number
    rotateY?: number
    rotateZ?: number
    opacity: number
  }
  animate: {
    x?: number
    y?: number
    scale?: number
    rotateX?: number
    rotateY?: number
    rotateZ?: number
    opacity: number
  }
  // Resting state tilt/offset for visual interest
  restingStyle?: React.CSSProperties
}

function getCardAnimation(index: number): CardAnimation {
  const animationType = (index % 5) as AnimationType

  switch (animationType) {
    // Animation 0: Hanging Drop - falls from above with slight bounce, rests with tilt
    case 0:
      return {
        initial: { y: -200, opacity: 0, rotateZ: -8 },
        animate: { y: 0, opacity: 1, rotateZ: index % 2 === 0 ? 2 : -2 },
        restingStyle: { transform: `rotate(${index % 2 === 0 ? 2 : -2}deg)` }
      }

    // Animation 1: 3D Flip - flips in from the side
    case 1:
      return {
        initial: { rotateY: -90, opacity: 0, scale: 0.8 },
        animate: { rotateY: 0, opacity: 1, scale: 1 },
      }

    // Animation 2: Spring Pop - bounces in from small
    case 2:
      return {
        initial: { scale: 0.2, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
      }

    // Animation 3: Diagonal Slide - slides in from corner with rotation
    case 3:
      const fromLeft = index % 2 === 0
      return {
        initial: {
          x: fromLeft ? -150 : 150,
          y: 100,
          opacity: 0,
          rotateZ: fromLeft ? -15 : 15
        },
        animate: {
          x: 0,
          y: 0,
          opacity: 1,
          rotateZ: fromLeft ? 3 : -3
        },
        restingStyle: { transform: `rotate(${fromLeft ? 3 : -3}deg)` }
      }

    // Animation 4: Float Rise - floats up with hover effect
    case 4:
      return {
        initial: { y: 80, opacity: 0, scale: 0.9 },
        animate: { y: -4, opacity: 1, scale: 1 },
        restingStyle: {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 24px -8px rgba(0,0,0,0.15)'
        }
      }

    default:
      return {
        initial: { y: 100, opacity: 0 },
        animate: { y: 0, opacity: 1 },
      }
  }
}

// Get spring config based on animation type
function getSpringConfig(animationType: AnimationType) {
  switch (animationType) {
    case 0: // Hanging Drop - bouncy
      return { stiffness: 200, damping: 15, mass: 1 }
    case 1: // 3D Flip - smooth
      return { stiffness: 300, damping: 25, mass: 0.8 }
    case 2: // Spring Pop - very bouncy
      return { stiffness: 400, damping: 12, mass: 0.5 }
    case 3: // Diagonal Slide - moderate
      return { stiffness: 250, damping: 20, mass: 1 }
    case 4: // Float Rise - gentle
      return { stiffness: 180, damping: 22, mass: 1.2 }
    default:
      return { stiffness: 200, damping: 20, mass: 1 }
  }
}

interface FolderGridProps {
  folders: Folder[]
  notes: Note[]
  noteTags: Record<string, Tag[]>
  starredNoteIds?: string[]
  onCreateFolder: () => void
  onCreateNote?: () => void
  onNoteClick: (noteId: string) => void
  onNoteDelete: (noteId: string) => void
  onToggleStar?: (noteId: string) => void
  onViewAllClick?: (folderId: string | null) => void
  onNoteDrop?: (noteId: string, folderId: string | null) => void
  searchQuery?: string
  className?: string
}

export function FolderGrid({
  folders,
  notes,
  noteTags,
  starredNoteIds = [],
  onCreateFolder,
  onCreateNote,
  onNoteClick,
  onNoteDelete,
  onToggleStar,
  onViewAllClick,
  onNoteDrop,
  searchQuery = '',
  className,
}: FolderGridProps) {
  // Currently expanded folder: undefined = none, null = Unsorted, string = folder id
  const [expandedFolderId, setExpandedFolderId] = useState<string | null | undefined>(undefined)
  const containerRef = useRef<HTMLDivElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // Group notes by folder
  const notesByFolder = useMemo(() => {
    const grouped: Record<string, Note[]> = {
      unsorted: [], // Notes with no folder
    }

    // Initialize folder groups
    folders.forEach(folder => {
      grouped[folder.id] = []
    })

    // Group notes
    notes.forEach(note => {
      if (note.folder_id && grouped[note.folder_id]) {
        grouped[note.folder_id].push(note)
      } else {
        grouped.unsorted.push(note)
      }
    })

    return grouped
  }, [folders, notes])

  // Get expanded folder data
  const expandedFolder = useMemo(() => {
    if (expandedFolderId === undefined) return null
    if (expandedFolderId === null) {
      return { folder: null, notes: notesByFolder.unsorted }
    }
    const folder = folders.find(f => f.id === expandedFolderId)
    return folder ? { folder, notes: notesByFolder[expandedFolderId] || [] } : null
  }, [expandedFolderId, folders, notesByFolder])

  // Handle folder card click
  const handleFolderClick = useCallback((folderId: string | null) => {
    setExpandedFolderId(prev => prev === folderId ? undefined : folderId)
  }, [])

  // Close popup
  const handleClose = useCallback(() => {
    setExpandedFolderId(undefined)
  }, [])

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && expandedFolderId !== undefined) {
        handleClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [expandedFolderId, handleClose])

  // Close when clicking outside the popup content
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (expandedFolderId !== undefined && popupRef.current && !popupRef.current.contains(e.target as Node)) {
        handleClose()
      }
    }

    if (expandedFolderId !== undefined) {
      // Add listener with a small delay to avoid immediate close
      const timer = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside)
      }, 100)
      return () => {
        clearTimeout(timer)
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [expandedFolderId, handleClose])

  // Check scroll state for scroll indicators
  const updateScrollState = useCallback(() => {
    const container = scrollContainerRef.current
    if (container) {
      setCanScrollLeft(container.scrollLeft > 0)
      setCanScrollRight(container.scrollLeft < container.scrollWidth - container.clientWidth - 10)
    }
  }, [])

  // Update scroll state when popup opens
  useEffect(() => {
    if (expandedFolderId !== undefined) {
      // Delay to allow DOM to render
      setTimeout(updateScrollState, 100)
    }
  }, [expandedFolderId, updateScrollState])

  // Scroll handlers
  const scrollLeft = () => {
    scrollContainerRef.current?.scrollBy({ left: -300, behavior: 'smooth' })
  }
  const scrollRight = () => {
    scrollContainerRef.current?.scrollBy({ left: 300, behavior: 'smooth' })
  }

  // All notes in folder (for horizontal scroll)
  const folderNotes = expandedFolder?.notes || []
  const isExpanded = expandedFolderId !== undefined

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {/* Folder grid - always visible */}
      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
      >
        {/* Unsorted folder (special) */}
        <FolderCard
          folder={null}
          notes={notesByFolder.unsorted}
          isExpanded={expandedFolderId === null}
          onClick={() => handleFolderClick(null)}
          onDrop={(noteId) => onNoteDrop?.(noteId, null)}
        />

        {/* User folders */}
        {folders.map(folder => (
          <FolderCard
            key={folder.id}
            folder={folder}
            notes={notesByFolder[folder.id] || []}
            isExpanded={expandedFolderId === folder.id}
            onClick={() => handleFolderClick(folder.id)}
            onDrop={(noteId) => onNoteDrop?.(noteId, folder.id)}
          />
        ))}

        {/* Create folder card */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onCreateFolder}
          className={cn(
            'rounded-2xl p-4 min-h-[180px]',
            'border-2 border-dashed border-[var(--craft-border)]',
            'flex flex-col items-center justify-center gap-2',
            'text-craft-muted hover:text-craft-secondary hover:border-[var(--craft-accent)]',
            'transition-colors duration-200'
          )}
        >
          <Plus className="h-8 w-8" />
          <span className="text-sm font-medium">New Folder</span>
        </motion.button>
      </motion.div>

      {/* Popup overlay for expanded folder - Transparent background with fly-out animation */}
      <AnimatePresence>
        {isExpanded && (
          <>
            {/* Backdrop - Light frost effect (can still see background) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 backdrop-blur-sm"
              onClick={handleClose}
              style={{
                background: 'radial-gradient(ellipse at 50% 30%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.06) 50%, rgba(240,245,255,0.03) 100%)',
              }}
            />

            {/* Popup content - floating panel */}
            <motion.div
              ref={popupRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[95vw] max-w-6xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Single row header - compact unified design */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="flex items-center justify-center mb-10"
              >
                <div className="flex items-center gap-3 px-4 py-2.5 bg-[color:var(--craft-bg-card)]/90 backdrop-blur-sm rounded-full shadow-lg border border-[var(--craft-border)] max-w-[90vw]">
                  {/* Folder icon + info */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[var(--craft-accent)] flex items-center justify-center flex-shrink-0">
                      <FolderIcon className="h-3.5 w-3.5 text-white" />
                    </div>
                    <span className="text-sm font-semibold text-craft-primary truncate max-w-[120px]">
                      {expandedFolder?.folder?.name || 'Unsorted'}
                    </span>
                    <span className="text-xs text-craft-muted">·</span>
                    <span className="text-xs text-craft-secondary">
                      {expandedFolder?.notes.length || 0}
                    </span>
                  </div>

                  {/* Separator + Drop zone pills */}
                  {(folders.length > 0 || expandedFolderId !== null) && folderNotes.length > 0 && (
                    <>
                      <div className="w-px h-5 bg-[var(--craft-border)]" />

                      {/* Drop zone pills - visible folder names */}
                      <div className="flex items-center gap-1.5">
                        {/* Unsorted pill */}
                        {expandedFolderId !== null && (
                          <PillDropZone
                            label="未分类"
                            icon="📥"
                            color="#6B7280"
                            onDrop={(noteId) => {
                              onNoteDrop?.(noteId, null)
                              handleClose()
                            }}
                          />
                        )}

                        {/* Show first 2 folders (excluding current), then overflow */}
                        {folders
                          .filter(f => f.id !== expandedFolderId)
                          .slice(0, 2)
                          .map((folder, idx) => (
                            <PillDropZone
                              key={folder.id}
                              label={folder.name}
                              icon="📁"
                              color={['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'][idx % 4]}
                              onDrop={(noteId) => {
                                onNoteDrop?.(noteId, folder.id)
                                handleClose()
                              }}
                            />
                          ))}

                        {/* More folders dropdown */}
                        <MoreFoldersDropdown
                          folders={folders}
                          currentFolderId={expandedFolderId}
                          onDrop={(noteId, folderId) => {
                            onNoteDrop?.(noteId, folderId)
                          }}
                          onClose={handleClose}
                        />
                      </div>
                    </>
                  )}

                  {/* Separator */}
                  <div className="w-px h-5 bg-[var(--craft-border)]" />

                  {/* Action buttons with Tooltips */}
                  <TooltipProvider delayDuration={300}>
                    <div className="flex items-center gap-1.5">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={onCreateNote}
                            className="h-7 w-7 rounded-full hover:bg-[var(--craft-accent-light)] text-[var(--craft-accent)]"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="bg-[color:var(--craft-text-primary)] text-white text-xs px-2 py-1">
                          <p>New Document</p>
                        </TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleClose}
                            className="h-7 w-7 rounded-full hover:bg-craft-hover text-craft-muted"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="bg-[color:var(--craft-text-primary)] text-white text-xs px-2 py-1">
                          <p>Close · ESC</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TooltipProvider>
                </div>
              </motion.div>

              {/* Content area - Horizontal scroll with fly-out animation */}
              <div className="relative">
                {folderNotes.length > 0 ? (
                  <>
                    {/* Scroll left button */}
                    <AnimatePresence>
                      {canScrollLeft && (
                        <motion.button
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          onClick={scrollLeft}
                          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[color:var(--craft-bg-card)] shadow-lg border border-[var(--craft-border)] flex items-center justify-center hover:bg-craft-hover transition-colors"
                        >
                          <ChevronLeft className="h-5 w-5 text-craft-secondary" />
                        </motion.button>
                      )}
                    </AnimatePresence>

                    {/* Horizontal scrolling document list - documents fly out */}
                    <div
                      ref={scrollContainerRef}
                      onScroll={updateScrollState}
                      className="flex gap-6 overflow-x-auto pb-6 pl-6 pr-10 scrollbar-hide scroll-smooth"
                      style={{
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                        WebkitOverflowScrolling: 'touch'
                      }}
                    >
                      {folderNotes.map((note) => (
                          <div
                            key={note.id}
                            className="flex-shrink-0 w-[260px]"
                          >
                            <NoteCard
                              id={note.id}
                              title={note.title}
                              content={note.content || ''}
                              updatedAt={note.updated_at || new Date().toISOString()}
                              tags={noteTags[note.id] || []}
                              searchQuery={searchQuery}
                              viewMode="grid"
                              isStarred={starredNoteIds.includes(note.id)}
                              onClick={() => onNoteClick(note.id)}
                              onDelete={() => onNoteDelete(note.id)}
                              onToggleStar={onToggleStar ? () => onToggleStar(note.id) : undefined}
                              draggable
                              tagMaxWidth={120}
                            />
                          </div>
                        ))}
                      </div>

                      {/* Scroll right button */}
                      <AnimatePresence>
                        {canScrollRight && (
                          <motion.button
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            onClick={scrollRight}
                            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[color:var(--craft-bg-card)] shadow-lg border border-[var(--craft-border)] flex items-center justify-center hover:bg-craft-hover transition-colors"
                          >
                            <ChevronRight className="h-5 w-5 text-craft-secondary" />
                          </motion.button>
                        )}
                      </AnimatePresence>

                    </>
                  ) : (
                    <EmptyState
                      icon={<FilePlus className="h-10 w-10 text-[var(--craft-text-muted)]" />}
                      title="This folder is empty"
                      description="Create your first document or drag documents here"
                      action={onCreateNote ? { label: 'Create Document', onClick: onCreateNote } : undefined}
                      className="py-16"
                    />
                  )}
                </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default FolderGrid

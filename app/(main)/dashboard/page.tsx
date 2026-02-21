'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Plus, FileText, AlertCircle, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { NoteCard } from '@/components/business/NoteCard'
import { FolderGrid } from '@/components/business/FolderGrid'
import { FolderModal } from '@/components/business/FolderModal'
import { FloatingToolbar } from '@/components/business/FloatingToolbar'
import { RecallSection } from '@/components/business/RecallSection'
import { SearchBar, type TimeFilter } from '@/components/business/SearchBar'
import { ExportButton } from '@/components/business/ExportButton'
import { ImportButton } from '@/components/business/ImportButton'
import { ViewToggle } from '@/components/business/ViewToggle'
import { AIChatPanel } from '@/components/business/AIChatPanel'
import { useAuthStore } from '@/lib/store/auth-store'
import { useNotesStore } from '@/lib/store/notes-store'
import { useSidebarStore } from '@/lib/store/sidebar-store'
import type { Tag, Note, Folder } from '@/lib/database.types'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { folderSchema } from '@/lib/validations'

type ViewMode = 'grid' | 'list' | 'columns'

export default function DashboardPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isLoading: authLoading } = useAuthStore()
  const {
    tags: availableTags,
    folders,
    starredNotes,
    loadSidebarData,
    refreshFolders,
    refreshStarred,
  } = useSidebarStore()
  const {
    notes,
    addNote,
    deleteNote,
    loadNotes,
    isLoading: notesLoading,
    error,
    clearError,
  } = useNotesStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null)
  const [noteTags, setNoteTags] = useState<Record<string, Tag[]>>({})
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all')
  const [searchTagIds, setSearchTagIds] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<'date' | 'name'>('date')
  const [folderDialogOpen, setFolderDialogOpen] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [isCreatingFolder, setIsCreatingFolder] = useState(false)
  const [selectedFolderId, setSelectedFolderId] = useState<string | null | undefined>(undefined)
  const [modalFolderId, setModalFolderId] = useState<string | null | undefined>(undefined)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Sync URL params with state (Single Source of Truth)
  useEffect(() => {
    // Folder param
    const folderParam = searchParams.get('folder')
    if (folderParam === null) {
      // No folder param - show all folders view
      setSelectedFolderId(undefined)
    } else if (folderParam === 'unsorted') {
      // Show unsorted notes (notes without folder)
      setSelectedFolderId(null)
    } else {
      // Show specific folder
      setSelectedFolderId(folderParam)
    }

    // Tag param
    const tagParam = searchParams.get('tag')
    setSelectedTagId(tagParam)
  }, [searchParams])

  // Load notes on mount
  useEffect(() => {
    if (!authLoading) {
      loadNotes()
      loadSidebarData()
    }
  }, [authLoading, loadNotes, loadSidebarData])

  // Load tags for all notes in a single batch request
  useEffect(() => {
    const fetchNoteTags = async () => {
      if (notes.length === 0) {
        setNoteTags({})
        return
      }

      try {
        const noteIds = notes.map(n => n.id)
        const response = await fetch('/api/notes/batch-tags', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ noteIds })
        })

        if (response.ok) {
          const data = await response.json()
          setNoteTags(data.tagsMap || {})
        }
      } catch (error) {
        console.error('Failed to fetch note tags:', error)
      }
    }

    fetchNoteTags()
  }, [notes])

  // Sidebar data loaded via store

  // Time filter helper
  const matchesTimeFilter = useCallback((note: typeof notes[0]) => {
    if (timeFilter === 'all') return true
    const noteDate = note.updated_at ? new Date(note.updated_at) : new Date()
    const now = new Date()

    switch (timeFilter) {
      case 'today': {
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        return noteDate >= today
      }
      case 'week': {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        return noteDate >= weekAgo
      }
      case 'month': {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        return noteDate >= monthAgo
      }
      default:
        return true
    }
  }, [timeFilter])

  // Filter notes
  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchesSearch =
        !searchQuery ||
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (note.content?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)

      const matchesSidebarTag =
        !selectedTagId ||
        (noteTags[note.id]?.some((tag) => tag.id === selectedTagId) ?? false)

      const matchesSearchTags =
        searchTagIds.length === 0 ||
        searchTagIds.every((tagId) =>
          noteTags[note.id]?.some((tag) => tag.id === tagId)
        )

      const matchesTime = matchesTimeFilter(note)

      const matchesFolder =
        selectedFolderId === undefined ||
        (selectedFolderId === null
          ? note.folder_id === null || note.folder_id === undefined
          : note.folder_id === selectedFolderId)

      return matchesSearch && matchesSidebarTag && matchesSearchTags && matchesTime && matchesFolder
    })
  }, [notes, searchQuery, selectedTagId, noteTags, searchTagIds, matchesTimeFilter, selectedFolderId])

  // Sort notes
  const sortedNotes = useMemo(() => {
    return [...filteredNotes].sort((a, b) => {
      if (sortBy === 'name') {
        const titleA = a.title?.toLowerCase() || ''
        const titleB = b.title?.toLowerCase() || ''
        return titleA.localeCompare(titleB)
      }
      const dateA = a.updated_at ? new Date(a.updated_at).getTime() : 0
      const dateB = b.updated_at ? new Date(b.updated_at).getTime() : 0
      return dateB - dateA
    })
  }, [filteredNotes, sortBy])

  const handleCreateNote = async () => {
    setIsCreating(true)
    const folderId = typeof selectedFolderId === 'string' ? selectedFolderId : undefined
    const id = await addNote({ title: '', content: '', folder_id: folderId })
    setIsCreating(false)
    if (id) {
      router.push(`/note/${id}`)
    }
  }

  const handleDeleteNote = async () => {
    if (noteToDelete) {
      setIsDeleting(true)
      const success = await deleteNote(noteToDelete)
      if (success) {
        await refreshStarred()
      }
      setIsDeleting(false)
      setNoteToDelete(null)
      setDeleteDialogOpen(false)
    }
  }

  const confirmDelete = (id: string) => {
    setNoteToDelete(id)
    setDeleteDialogOpen(true)
  }

  const handleImport = async (importedNotes: Array<{ title: string; content: string; tags: string[] }>) => {
    for (const note of importedNotes) {
      await addNote({ title: note.title, content: note.content })
    }
    loadNotes()
  }

  const handleCreateFolder = async (name: string) => {
    const validation = folderSchema.safeParse({ name })
    if (!validation.success) {
      toast.error(validation.error.issues[0].message)
      return
    }
    try {
      setIsCreatingFolder(true)
      const response = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: validation.data.name })
      })
      if (response.ok) {
        setFolderDialogOpen(false)
        setNewFolderName('')
        await refreshFolders()
      } else if (response.status === 409) {
        toast.error(`A folder named "${name}" already exists.`)
      } else {
        toast.error('Failed to create folder.')
      }
    } catch (error) {
      console.error('Failed to create folder:', error)
      toast.error('Failed to create folder.')
    } finally {
      setIsCreatingFolder(false)
    }
  }

  const openFolderDialog = () => {
    setNewFolderName('')
    setFolderDialogOpen(true)
  }

  const openFolderModal = (folderId: string | null) => {
    setModalFolderId(folderId)
    setIsModalOpen(true)
  }

  const handleMoveNoteToFolder = useCallback(async (noteId: string, folderId: string | null) => {
    try {
      const response = await fetch(`/api/notes/${noteId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder_id: folderId })
      })
      if (response.ok) {
        loadNotes()
      }
    } catch (error) {
      console.error('Failed to move note to folder:', error)
      toast.error('Failed to move note to folder')
    }
  }, [loadNotes])

  const closeFolderModal = () => {
    setIsModalOpen(false)
    setModalFolderId(undefined)
  }

  const handleNoteClick = useCallback((noteId: string) => {
    router.push(`/note/${noteId}`)
  }, [router])

  // Toggle star status for a note
  const handleToggleStar = useCallback(async (noteId: string) => {
    try {
      const response = await fetch(`/api/notes/${noteId}/star`, {
        method: 'POST',
      })
      if (response.ok) {
        // Refresh starred notes to update sidebar
        await refreshStarred()
        // Also refresh notes to update is_starred field
        loadNotes()
      }
    } catch (error) {
      console.error('Failed to toggle star:', error)
      toast.error('Failed to update star status')
    }
  }, [loadNotes, refreshStarred])

  const modalFolder = modalFolderId === null
    ? null
    : folders.find(f => f.id === modalFolderId) || null

  const modalNotes = useMemo(() => {
    if (modalFolderId === undefined) return []
    if (modalFolderId === null) {
      return notes.filter(n => !n.folder_id)
    }
    return notes.filter(n => n.folder_id === modalFolderId)
  }, [notes, modalFolderId])

  // Dynamic page title based on selected folder or tag
  const pageTitle = useMemo(() => {
    // If tag is selected, show tag name
    if (selectedTagId) {
      const tag = availableTags.find(t => t.id === selectedTagId)
      return tag ? `#${tag.name}` : 'Tagged Notes'
    }
    // Otherwise show folder name
    if (selectedFolderId === undefined) return 'All Folders'
    if (selectedFolderId === null) return 'Unsorted'
    const folder = folders.find(f => f.id === selectedFolderId)
    return folder?.name || 'Folder'
  }, [selectedFolderId, folders, selectedTagId, availableTags])

  // Loading state
  if (authLoading) {
    return (
      <div className="bg-[color:var(--craft-bg-primary)] min-h-full">
        <div className="p-6">
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-[color:var(--craft-bg-card)] border border-[var(--craft-border)] rounded-xl p-4">
                <Skeleton className="h-6 w-3/4 mb-4" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-5/6 mb-2" />
                <Skeleton className="h-4 w-4/6 mb-4" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[color:var(--craft-bg-primary)] min-h-full">
      {/* Error message */}
      {error && (
        <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600 animate-in fade-in slide-in-from-top-2 duration-200">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={clearError}>
            Dismiss
          </Button>
        </div>
      )}

      {/* Page header */}
      <div className="px-6 py-4 border-b border-[var(--craft-border)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-craft-secondary hover:text-craft-primary"
              onClick={handleCreateNote}
              disabled={isCreating}
              aria-label="Create new document"
            >
              <Plus className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold text-craft-primary">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-2">
            <ImportButton onImport={handleImport} />
            <ExportButton mode="bulk" notes={notes} noteTagsMap={noteTags} />
            <ViewToggle mode={viewMode} onChange={setViewMode} />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Sort options">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setSortBy('date')}>
                  Sort by date {sortBy === 'date' && '✓'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy('name')}>
                  Sort by name {sortBy === 'name' && '✓'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Search bar */}
      <div className="px-6 py-4">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          timeFilter={timeFilter}
          onTimeFilterChange={setTimeFilter}
          selectedTagIds={searchTagIds}
          onTagFilterChange={setSearchTagIds}
          availableTags={availableTags}
          className="max-w-xl"
        />
      </div>

      {/* Smart Recall Section */}
      {viewMode === 'grid' && notes.length > 0 && (
        <div className="px-6 pb-4">
          <RecallSection />
        </div>
      )}

      {/* Content area */}
      <div className="px-6 pb-6">
        {notesLoading && notes.length === 0 ? (
          <div className={cn(
            'grid',
            viewMode === 'list'
              ? 'grid-cols-1 gap-1'
              : viewMode === 'columns'
                ? 'grid-cols-2 lg:grid-cols-4 gap-3'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3'
          )}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-gradient-to-b from-[color:var(--craft-bg-secondary)] to-[color:var(--craft-bg-card)] rounded-xl overflow-hidden">
                <div className="aspect-[4/5] p-4">
                  <div className="h-full bg-[color:var(--craft-bg-card)]/90 rounded-lg p-3">
                    <Skeleton className="h-4 w-3/4 mb-3" />
                    <Skeleton className="h-2 w-full mb-2" />
                    <Skeleton className="h-2 w-5/6 mb-2" />
                    <Skeleton className="h-2 w-4/6" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : selectedFolderId === undefined && !searchQuery && !selectedTagId ? (
          <FolderGrid
            folders={folders}
            notes={notes}
            noteTags={noteTags}
            starredNoteIds={starredNotes.map(n => n.id)}
            onCreateFolder={openFolderDialog}
            onCreateNote={handleCreateNote}
            onNoteClick={handleNoteClick}
            onNoteDelete={confirmDelete}
            onToggleStar={handleToggleStar}
            onViewAllClick={openFolderModal}
            onNoteDrop={handleMoveNoteToFolder}
            searchQuery={searchQuery}
          />
        ) : sortedNotes.length > 0 ? (
          <div className={cn(
            'grid animate-in fade-in duration-200',
            viewMode === 'list'
              ? 'grid-cols-1 gap-1'
              : viewMode === 'columns'
                ? 'grid-cols-2 lg:grid-cols-4 gap-3'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3'
          )}>
            {sortedNotes.map((note) => (
              <NoteCard
                key={note.id}
                id={note.id}
                title={note.title}
                content={note.content || ''}
                updatedAt={note.updated_at || new Date().toISOString()}
                tags={noteTags[note.id] || []}
                searchQuery={searchQuery}
                viewMode={viewMode}
                isStarred={starredNotes.some(s => s.id === note.id)}
                onClick={() => handleNoteClick(note.id)}
                onDelete={() => confirmDelete(note.id)}
                onToggleStar={() => handleToggleStar(note.id)}
                draggable
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FileText className="h-10 w-10 text-craft-muted" />}
            title={searchQuery ? 'No docs found' : 'No docs yet'}
            description={searchQuery
              ? 'Try a different search term'
              : 'Create your first document to start capturing your ideas'}
            action={!searchQuery ? {
              label: isCreating ? 'Creating...' : 'New Document',
              onClick: handleCreateNote
            } : undefined}
          />
        )}
      </div>

      {/* Floating Toolbar */}
      <FloatingToolbar
        onCreateFolder={handleCreateFolder}
        onCreateNote={handleCreateNote}
        isCreatingNote={isCreating}
      />

      {/* AI Assistant button */}
      <AIChatPanel />

      {/* Delete confirmation dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Document</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this document? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteNote} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create folder dialog */}
      <Dialog open={folderDialogOpen} onOpenChange={setFolderDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Create New Folder</DialogTitle>
            <DialogDescription>Organize your documents by creating folders.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="folder-name" className="text-sm font-medium">Folder Name</Label>
            <Input
              id="folder-name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="My Folder"
              className="mt-2"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newFolderName.trim()) {
                  handleCreateFolder(newFolderName.trim())
                }
              }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFolderDialogOpen(false)} disabled={isCreatingFolder}>
              Cancel
            </Button>
            <Button onClick={() => handleCreateFolder(newFolderName.trim())} disabled={!newFolderName.trim() || isCreatingFolder}>
              {isCreatingFolder ? 'Creating...' : 'Create Folder'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Folder modal */}
      <FolderModal
        isOpen={isModalOpen}
        folder={modalFolder}
        notes={modalNotes}
        noteTags={noteTags}
        onClose={closeFolderModal}
        onNoteClick={(noteId) => {
          closeFolderModal()
          handleNoteClick(noteId)
        }}
        onNoteDelete={(noteId) => {
          confirmDelete(noteId)
        }}
        onCreateNote={() => {
          closeFolderModal()
          if (modalFolderId && typeof modalFolderId === 'string') {
            setSelectedFolderId(modalFolderId)
          }
          handleCreateNote()
        }}
      />
    </div>
  )
}

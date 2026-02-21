'use client'

import { useEffect, useState, useCallback, useMemo, Suspense } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { DashboardSidebar } from '@/components/layout/DashboardSidebar'
import { HeaderProvider, useHeaderContext } from '@/lib/contexts/header-context'
import { useAuthStore } from '@/lib/store/auth-store'
import { useNotesStore } from '@/lib/store/notes-store'
import { useSidebarStore } from '@/lib/store/sidebar-store'
import { cn } from '@/lib/utils'
import { folderSchema } from '@/lib/validations'
import { useKeyboardShortcuts, createGlobalShortcuts } from '@/hooks/useKeyboardShortcuts'
import { CommandMenu } from '@/components/business/CommandMenu'

interface MainLayoutProps {
  children: React.ReactNode
}

// Header wrapper component that uses context
function HeaderWithContext() {
  const { editorProps, isSidebarOpen, toggleSidebar } = useHeaderContext()
  return (
    <Header
      editorProps={editorProps || undefined}
      onToggleSidebar={toggleSidebar}
      isSidebarOpen={isSidebarOpen}
    />
  )
}

function MainLayoutContent({ children }: MainLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { isLoading: authLoading } = useAuthStore()
  const { notes, loadNotes } = useNotesStore()
  const {
    tags: availableTags,
    folders,
    starredNotes,
    loadSidebarData,
    refreshFolders,
  } = useSidebarStore()
  const { isSidebarOpen, toggleSidebar } = useHeaderContext()

  // Mobile sidebar open state (Apple-style push effect)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  // Sidebar shared state
  const [isCreating, setIsCreating] = useState(false)

  // Command menu state (Cmd+K)
  const [isCommandMenuOpen, setIsCommandMenuOpen] = useState(false)

  // Close sidebar on route change
  useEffect(() => {
    setIsMobileSidebarOpen(false)
  }, [pathname])

  // Derive selectedFolderId and selectedTagId from URL (Single Source of Truth)
  const folderParam = searchParams.get('folder')
  const tagParam = searchParams.get('tag')

  const selectedFolderId: string | null | undefined =
    folderParam === null ? undefined :
    folderParam === 'unsorted' ? null :
    folderParam

  const selectedTagId: string | null = tagParam

  // Load sidebar data
  useEffect(() => {
    if (!authLoading) {
      loadSidebarData()
    }
  }, [authLoading, loadSidebarData])

  // Create note handler
  const handleCreateNote = async () => {
    setIsCreating(true)
    try {
      const folderId = typeof selectedFolderId === 'string' ? selectedFolderId : undefined
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: '', content: '', folder_id: folderId }),
      })
      if (response.ok) {
        const data = await response.json()
        router.push(`/note/${data.id}`)
      }
    } catch (error) {
      console.error('Failed to create note:', error)
    } finally {
      setIsCreating(false)
    }
  }

  // Create folder handler
  const handleCreateFolder = async (name: string) => {
    const validation = folderSchema.safeParse({ name })
    if (!validation.success) return
    try {
      const response = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: validation.data.name }),
      })
      if (response.ok) {
        await refreshFolders()
      }
    } catch (error) {
      console.error('Failed to create folder:', error)
    }
  }

  // Move note to folder handler
  const handleMoveNoteToFolder = useCallback(async (noteId: string, folderId: string | null) => {
    try {
      const response = await fetch(`/api/notes/${noteId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder_id: folderId }),
      })
      if (response.ok) {
        loadNotes()
      }
    } catch (error) {
      console.error('Failed to move note to folder:', error)
    }
  }, [loadNotes])

  // Rename folder handler
  const handleRenameFolder = useCallback(async (folderId: string, newName: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/folders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: folderId, name: newName }),
      })
      if (response.ok) {
        await refreshFolders()
        return true
      }
      return false
    } catch (error) {
      console.error('Failed to rename folder:', error)
      return false
    }
  }, [refreshFolders])

  // Delete folder handler
  const handleDeleteFolder = useCallback(async (folderId: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/folders?id=${folderId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        await refreshFolders()
        loadNotes() // Refresh notes as they may have moved to unsorted
        // If we were viewing the deleted folder, go back to all folders
        if (selectedFolderId === folderId) {
          router.push('/dashboard')
        }
        return true
      }
      return false
    } catch (error) {
      console.error('Failed to delete folder:', error)
      return false
    }
  }, [refreshFolders, loadNotes, selectedFolderId, router])

  // URL-based navigation handlers for sidebar
  const handleFolderSelect = useCallback((folderId: string | null | undefined) => {
    if (folderId === undefined) {
      router.push('/dashboard')
    } else if (folderId === null) {
      router.push('/dashboard?folder=unsorted')
    } else {
      router.push(`/dashboard?folder=${folderId}`)
    }
  }, [router])

  const handleTagSelect = useCallback((tagId: string | null) => {
    if (tagId === null) {
      router.push('/dashboard')
    } else {
      router.push(`/dashboard?tag=${tagId}`)
    }
  }, [router])

  // Global keyboard shortcuts (Cmd+N, Cmd+Shift+F, Cmd+\ on non-editor pages)
  const isNotePage = pathname?.startsWith('/note/')
  const globalShortcuts = useMemo(() => {
    const shortcuts = createGlobalShortcuts({
      onNewNote: handleCreateNote,
      onSearchFocus: () => {
        const searchInput = document.querySelector<HTMLInputElement>('input[name="search"]')
        searchInput?.focus()
      },
      onToggleSidebar: isNotePage ? undefined : toggleSidebar,
    })
    // Add Cmd+K shortcut for command menu
    shortcuts.push({
      key: 'k',
      ctrl: true,
      meta: true,
      action: () => setIsCommandMenuOpen(prev => !prev),
      description: 'Open command menu',
    })
    return shortcuts
  }, [handleCreateNote, toggleSidebar, isNotePage])

  useKeyboardShortcuts({ shortcuts: globalShortcuts })

  const { backdropStyle } = useHeaderContext()

  // Default backdrop when no page-specific backdrop is set
  const defaultBackdrop: React.CSSProperties = {
    background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)'
  }

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-[var(--craft-bg-secondary)]">
      {/* Skip to content link for keyboard navigation */}
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>

      {/* Global Header - Fixed at top, shares background with sidebar */}
      <HeaderWithContext />

      {/* Mobile menu toggle button */}
      <button
        onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        className={cn(
          'fixed top-3.5 left-4 z-[70] lg:hidden',
          'w-9 h-9 flex items-center justify-center',
          'rounded-full bg-[color:var(--craft-bg-card)]/80 backdrop-blur-lg',
          'shadow-[0_2px_8px_rgba(0,0,0,0.08)]',
          'border border-[var(--craft-border)]',
          'transition-all duration-300 ease-out',
          'hover:bg-[color:var(--craft-bg-card)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.12)]',
          'active:scale-95',
          isMobileSidebarOpen && 'bg-[color:var(--craft-bg-card)] shadow-[0_4px_12px_rgba(0,0,0,0.12)]'
        )}
        aria-label={isMobileSidebarOpen ? 'Close menu' : 'Open menu'}
      >
        <div className="relative w-5 h-5">
          <Menu
            className={cn(
              'absolute inset-0 h-5 w-5 transition-all duration-300',
              isMobileSidebarOpen ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'
            )}
          />
          <X
            className={cn(
              'absolute inset-0 h-5 w-5 transition-all duration-300',
              isMobileSidebarOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
            )}
          />
        </div>
      </button>

      {/* Mobile Sidebar - fixed, unified animation with PC (opacity + translateX) */}
      <div
        role="navigation"
        aria-label="Mobile sidebar"
        className={cn(
          'fixed left-0 top-14 h-[calc(100vh-56px)] z-[var(--z-sidebar)] lg:hidden',
          'transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
          isMobileSidebarOpen
            ? 'translate-x-0 opacity-100'
            : '-translate-x-full opacity-0 pointer-events-none'
        )}
      >
        <DashboardSidebar
          tags={availableTags}
          selectedTagId={selectedTagId}
          onTagSelect={handleTagSelect}
          onCreateNote={handleCreateNote}
          onCreateFolder={() => handleCreateFolder('New Folder')}
          isCreating={isCreating}
          noteCount={notes.length}
          starredNotes={starredNotes}
          folders={folders}
          selectedFolderId={selectedFolderId}
          onFolderSelect={handleFolderSelect}
          onNoteDrop={handleMoveNoteToFolder}
          onRenameFolder={handleRenameFolder}
          onDeleteFolder={handleDeleteFolder}
          className="h-full shadow-[4px_0_24px_rgba(0,0,0,0.08)]"
        />
      </div>

      {/* Desktop Sidebar - fixed position */}
      <div
        role="navigation"
        aria-label="Desktop sidebar"
        className={cn(
          'hidden lg:block fixed left-0 top-14 h-[calc(100vh-56px)] z-[var(--z-sidebar)]',
          'transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
          isSidebarOpen ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
        )}
      >
        <DashboardSidebar
          tags={availableTags}
          selectedTagId={selectedTagId}
          onTagSelect={handleTagSelect}
          onCreateNote={handleCreateNote}
          onCreateFolder={() => handleCreateFolder('New Folder')}
          isCreating={isCreating}
          noteCount={notes.length}
          starredNotes={starredNotes}
          folders={folders}
          selectedFolderId={selectedFolderId}
          onFolderSelect={handleFolderSelect}
          onNoteDrop={handleMoveNoteToFolder}
          onRenameFolder={handleRenameFolder}
          onDeleteFolder={handleDeleteFolder}
          className="h-full"
        />
      </div>

      {/* Content area */}
      <main
        id="main-content"
        role="main"
        className={cn(
          'pt-14 min-h-screen',
          'transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
          isSidebarOpen ? 'lg:ml-72' : 'lg:ml-0'
        )}
      >
        {/* Backdrop container with rounded corners */}
        <div className="min-h-[calc(100vh-56px)] relative m-2 rounded-[24px] overflow-hidden">
          {/* Backdrop layer - fixed position for parallax effect */}
          <div
            className={cn(
              'fixed inset-0 pointer-events-none',
              'transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
              isSidebarOpen ? 'lg:left-72' : 'lg:left-0'
            )}
            style={{
              top: '56px',
              right: 0,
              bottom: 0,
              margin: '8px',
              borderRadius: '24px',
              ...(backdropStyle || defaultBackdrop),
            }}
            aria-hidden="true"
          />
          {/* Page content */}
          <div className="relative min-h-full">
            {children}
          </div>
        </div>
      </main>

      {/* Command Menu (Cmd+K) */}
      <CommandMenu
        open={isCommandMenuOpen}
        onOpenChange={setIsCommandMenuOpen}
      />
    </div>
  )
}

// Main layout wrapper with HeaderProvider and Suspense
export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <HeaderProvider>
      <Suspense fallback={
        <div className="min-h-screen bg-[var(--craft-bg-primary)] pt-16 flex items-center justify-center">
          <div className="animate-pulse text-craft-muted">Loading...</div>
        </div>
      }>
        <MainLayoutContent>{children}</MainLayoutContent>
      </Suspense>
    </HeaderProvider>
  )
}

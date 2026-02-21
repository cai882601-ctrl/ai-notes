'use client'

import { useEffect, useState, DragEvent } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Plus,
  FileText,
  CheckSquare,
  Calendar,
  Sparkles,
  Users,
  Radar,
  ChevronDown,
  ChevronRight,
  Settings,
  Download,
  Inbox,
  LayoutGrid,
  Hash,
  Star as StarIcon,
  Folder as FolderIcon,
  MoreHorizontal,
  Pencil,
  Trash2
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { EmptyState } from '@/components/ui/empty-state'
import { toast } from 'sonner'
import { useTouchDevice } from '@/lib/hooks/use-touch-device'
import { noteSchema, tagSchema } from '@/lib/validations'
import type { Tag, Note, Folder } from '@/lib/database.types'
import { useAuthStore } from '@/lib/store/auth-store'
import { useSidebarStore } from '@/lib/store/sidebar-store'
import { motion, AnimatePresence } from 'framer-motion'

interface DashboardSidebarProps {
  tags?: Tag[]
  selectedTagId?: string | null
  onTagSelect?: (tagId: string | null) => void
  onCreateNote?: () => void
  onCreateFolder?: () => void
  isCreating?: boolean
  noteCount?: number
  starredNotes?: Note[]
  folders?: Folder[]
  // undefined = all docs, null = unsorted, string = specific folder
  selectedFolderId?: string | null | undefined
  onFolderSelect?: (folderId: string | null | undefined) => void
  // Drag and drop: move note to folder
  onNoteDrop?: (noteId: string, folderId: string | null) => void
  // Folder management
  onRenameFolder?: (folderId: string, newName: string) => Promise<boolean>
  onDeleteFolder?: (folderId: string) => Promise<boolean>
  className?: string
}

interface NavItem {
  icon: React.ReactNode
  label: string
  href?: string
  onClick?: () => void
  badge?: string | number
  active?: boolean
  color?: string
}

const TAG_COLORS = [
  '#22c55e', // green
  '#3b82f6', // blue
  '#f59e0b', // amber
  '#ec4899', // pink
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#ef4444', // red
  '#10b981', // emerald
]

export function DashboardSidebar({
  tags = [],
  selectedTagId,
  onTagSelect,
  onCreateNote,
  onCreateFolder,
  isCreating,
  noteCount = 0,
  starredNotes = [],
  folders = [],
  selectedFolderId,
  onFolderSelect,
  onNoteDrop,
  onRenameFolder,
  onDeleteFolder,
  className,
}: DashboardSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, profile } = useAuthStore()
  const { refreshTags, refreshStarred } = useSidebarStore()
  const isTouchDevice = useTouchDevice()

  // Section collapse states
  const [sections, setSections] = useState({
    starred: true,
    folders: true,
    tags: true
  })

  // Tag creation popover state
  const [isTagPopoverOpen, setIsTagPopoverOpen] = useState(false)
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0])
  const [isCreatingTag, setIsCreatingTag] = useState(false)
  const [isMounted, setIsMounted] = useState(false)

  // Starred note creation state
  const [isCreatingStarred, setIsCreatingStarred] = useState(false)

  // Drag and drop state: track which folder is being hovered
  const [dragOverFolderId, setDragOverFolderId] = useState<string | null | undefined>(undefined)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Folder editing state
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null)
  const [editingFolderName, setEditingFolderName] = useState('')

  // Start editing a folder name
  const startEditingFolder = (folder: Folder) => {
    setEditingFolderId(folder.id)
    setEditingFolderName(folder.name)
  }

  // Cancel editing
  const cancelEditingFolder = () => {
    setEditingFolderId(null)
    setEditingFolderName('')
  }

  // Save folder rename
  const saveEditingFolder = async () => {
    if (!editingFolderId || !editingFolderName.trim()) {
      cancelEditingFolder()
      return
    }
    const success = await onRenameFolder?.(editingFolderId, editingFolderName.trim())
    if (success) {
      cancelEditingFolder()
    }
  }

  // Delete folder with confirmation
  const handleDeleteFolder = async (folderId: string, folderName: string) => {
    const confirmed = window.confirm(`Delete folder "${folderName}"? Notes in this folder will be moved to Unsorted.`)
    if (confirmed) {
      await onDeleteFolder?.(folderId)
    }
  }

  // Drag event handlers for folder drop zones
  const handleDragOver = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDragEnter = (e: DragEvent<HTMLButtonElement>, folderId: string | null) => {
    e.preventDefault()
    setDragOverFolderId(folderId)
  }

  const handleDragLeave = (e: DragEvent<HTMLButtonElement>) => {
    // Only reset if leaving the button entirely (not entering a child element)
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverFolderId(undefined)
    }
  }

  const handleDrop = (e: DragEvent<HTMLButtonElement>, folderId: string | null) => {
    e.preventDefault()
    setDragOverFolderId(undefined)
    const noteId = e.dataTransfer.getData('application/x-note-id') || e.dataTransfer.getData('text/plain')
    if (noteId && onNoteDrop) {
      onNoteDrop(noteId, folderId)
    }
  }

  const handleCreateStarredNote = async () => {
    if (isCreatingStarred) return
    const validation = noteSchema.safeParse({ title: '', content: '' })
    if (!validation.success) {
      toast.error(validation.error.issues[0].message)
      return
    }
    setIsCreatingStarred(true)
    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.data),
      })
      if (!response.ok) {
        throw new Error('Failed to create note')
      }
      const data = await response.json()

      const starResponse = await fetch(`/api/notes/${data.id}/star`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ starred: true }),
      })
      if (!starResponse.ok) {
        throw new Error('Failed to star note')
      }

      await refreshStarred()
      router.push(`/note/${data.id}`)
    } catch (error) {
      console.error('Failed to create starred note:', error)
      toast.error('Failed to create starred note')
    } finally {
      setIsCreatingStarred(false)
    }
  }

  const handleCreateTag = async () => {
    const name = newTagName.trim()
    if (!name || isCreatingTag) return
    const validation = tagSchema.safeParse({ name })
    if (!validation.success) {
      toast.error(validation.error.issues[0].message)
      return
    }
    setIsCreatingTag(true)
    try {
      const response = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: validation.data.name, color: newTagColor }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        toast.error(data.error || 'Failed to create tag')
        return
      }
      setNewTagName('')
      setNewTagColor(TAG_COLORS[0])
      setIsTagPopoverOpen(false)
      await refreshTags()
    } catch (error) {
      console.error('Failed to create tag:', error)
      toast.error('Failed to create tag')
    } finally {
      setIsCreatingTag(false)
    }
  }

  const toggleSection = (section: keyof typeof sections) => {
    setSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  // Get display name from profile or user metadata
  const displayName = profile?.display_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'My Space'

  // Get avatar from profile or user metadata
  const avatarUrl = profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture

  const navItems: NavItem[] = [
    {
      icon: <LayoutGrid className="h-[18px] w-[18px]" />,
      label: 'All Folders',
      href: '/dashboard',
      onClick: () => {
        onTagSelect?.(null)
        onFolderSelect?.(undefined) // Reset to show all folders view
        router.push('/dashboard')
      },
      badge: noteCount > 0 ? noteCount : undefined,
      active: !selectedTagId && selectedFolderId === undefined && pathname === '/dashboard',
    },
    {
      icon: <CheckSquare className="h-[18px] w-[18px]" />,
      label: 'Tasks',
      href: '/tasks',
      active: pathname === '/tasks',
    },
    {
      icon: <Calendar className="h-[18px] w-[18px]" />,
      label: 'Calendar',
      href: '/calendar',
      active: pathname === '/calendar',
    },
    {
      icon: <Sparkles className="h-[18px] w-[18px]" />,
      label: 'Imagine',
      href: '/imagine',
      active: pathname === '/imagine',
    },
    {
      icon: <Radar className="h-[18px] w-[18px]" />,
      label: 'Monitor',
      href: '/monitor',
      active: pathname?.startsWith('/monitor'),
    },
    {
      icon: <Trash2 className="h-[18px] w-[18px]" />,
      label: 'Trash',
      href: '/trash',
      active: pathname === '/trash',
    },
    {
      icon: <Users className="h-[18px] w-[18px]" />,
      label: 'Shared With Me',
      href: '/shared',
      active: pathname === '/shared',
      badge: 'Soon'
    },
  ]

  // Default tag colors (fallback if tag has no color)
  const defaultTagColors = ['#3B82F6', '#8B5CF6', '#F97316', '#EC4899', '#06B6D4', '#22C55E']
  const iconButtonClass =
    'p-1 rounded hover:bg-craft-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--craft-accent)]/40'

  return (
    <aside
      className={cn(
        // Spec 2.2: Left Sidebar 288px (w-72)
        'w-72 flex-shrink-0 flex flex-col',
        // Craft.do style: Same background as outer shell
        'bg-[var(--craft-bg-secondary)]',
        // No border - seamless with header and outer area
        'transition-all duration-300 ease-out', // Spec 6.1
        className
      )}
    >
      <div className="flex flex-col h-full">
        {/* Spec 5.1: Workspace Selector */}
        <div className="p-3">
          <button
            aria-label="Workspace menu"
            className={cn(
              'w-full flex items-center gap-2.5 px-2 h-[32px] rounded-[10px]',
              'hover:bg-[var(--craft-bg-hover)] transition-colors duration-150',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1',
              'group'
            )}
          >
            <Avatar className="h-5 w-5 shrink-0 border border-black/5">
              <AvatarImage src={avatarUrl || undefined} alt={displayName} referrerPolicy="no-referrer" />
              <AvatarFallback className="bg-[var(--craft-accent)] text-white text-[9px]">
                {displayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-[13px] font-medium text-[var(--craft-text-primary)] truncate flex-1 text-left">
              {displayName}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-craft-muted group-hover:text-craft-secondary transition-colors" />
          </button>
        </div>

        {/* Spec 5.1: New Document Button */}
        <div className="px-3 pb-2">
          <Button
            onClick={onCreateNote}
            disabled={isCreating}
            variant="ghost"
            className={cn(
              'w-full justify-start gap-2 h-[32px] px-2',
              'text-[13px] font-medium text-[var(--craft-text-primary)]',
              'hover:bg-[var(--craft-bg-hover)] active:bg-[var(--craft-bg-active)]',
              'transition-colors duration-150 rounded-[10px]'
            )}
          >
            <div className="flex items-center justify-center w-[18px] h-[18px] rounded-full border border-current opacity-60">
              <Plus className="h-3 w-3" />
            </div>
            {isCreating ? 'Creating...' : 'New Document'}
          </Button>
        </div>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-2 space-y-4 py-2 sidebar-scroll">

          {/* Main Navigation */}
          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const itemClassName = cn(
                'w-full flex items-center gap-3 px-2 h-[32px] rounded-[10px] transition-colors duration-150',
                'text-[13px] font-medium',
                item.active
                  ? 'bg-[var(--craft-bg-active)] text-[var(--craft-text-primary)]'
                  : 'text-[var(--craft-text-secondary)] hover:bg-[var(--craft-bg-hover)] hover:text-[var(--craft-text-primary)]'
              )

              const content = (
                <>
                  <span className={cn('opacity-70', item.active && 'opacity-100 text-[var(--craft-accent)]')}>
                    {item.icon}
                  </span>
                  <span className="flex-1 text-left truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="text-[11px] font-normal text-craft-muted min-w-[16px] text-center">
                      {item.badge}
                    </span>
                  )}
                </>
              )

              if (item.href) {
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={itemClassName}
                    onClick={item.onClick}
                    aria-current={item.active ? 'page' : undefined}
                  >
                    {content}
                  </Link>
                )
              }

              return (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className={itemClassName}
                  aria-current={item.active ? 'page' : undefined}
                >
                  {content}
                </button>
              )
            })}
          </nav>

          {/* Starred Section */}
          <div className="space-y-0.5">
            <div className="w-full flex items-center justify-between px-2 py-1 group">
              <button
                onClick={() => toggleSection('starred')}
                aria-expanded={sections.starred}
                aria-controls="sidebar-starred-section"
                className="flex items-center gap-2 text-craft-muted group-hover:text-craft-secondary transition-colors"
              >
                <StarIcon className="h-3.5 w-3.5" />
                <span className="text-[11px] font-semibold uppercase tracking-wider">Starred</span>
              </button>
              <div className={cn(
                "flex items-center gap-1 transition-opacity",
                isTouchDevice ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              )}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCreateStarredNote()
                      }}
                      className={iconButtonClass}
                      aria-label="Create starred document"
                      disabled={isCreatingStarred}
                    >
                      <Plus className="h-3 w-3 text-craft-muted hover:text-craft-secondary" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">New starred doc</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleSection('starred')
                      }}
                      className={iconButtonClass}
                      aria-label={sections.starred ? 'Collapse starred' : 'Expand starred'}
                      aria-expanded={sections.starred}
                      aria-controls="sidebar-starred-section"
                    >
                      <motion.div
                        animate={{ rotate: sections.starred ? 0 : -90 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown className="h-3 w-3 text-craft-muted" />
                      </motion.div>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {sections.starred ? 'Collapse' : 'Expand'}
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {sections.starred && (
                <motion.div
                  id="sidebar-starred-section"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  {starredNotes.length > 0 ? (
                    <div className="space-y-0.5 mt-1">
                      {starredNotes.slice(0, 5).map((note) => (
                        <Link
                          key={note.id}
                          href={`/note/${note.id}`}
                          className={cn(
                            'w-full flex items-center gap-2 px-2 h-[32px] pl-8 rounded-[10px] transition-colors duration-150',
                            'text-[13px] text-[var(--craft-text-secondary)]',
                            'hover:bg-[var(--craft-bg-hover)] hover:text-[var(--craft-text-primary)]'
                          )}
                        >
                          <StarIcon className="h-3.5 w-3.5 text-amber-400 fill-amber-400 shrink-0" />
                          <span className="truncate">{note.title || 'Untitled'}</span>
                        </Link>
                      ))}
                      {starredNotes.length > 5 && (
                        <div className="px-2 py-1 pl-8 text-[11px] text-craft-muted">
                          +{starredNotes.length - 5} more
                        </div>
                      )}
                    </div>
                  ) : (
                    <EmptyState compact title="Star Docs to keep them close" />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Folders Section */}
          <div className="space-y-0.5">
            <div className="w-full flex items-center justify-between px-2 py-1 group">
              <button
                onClick={() => toggleSection('folders')}
                aria-expanded={sections.folders}
                aria-controls="sidebar-folders-section"
                className="flex items-center gap-2 text-craft-muted group-hover:text-craft-secondary transition-colors"
              >
                <FolderIcon className="h-3.5 w-3.5" />
                <span className="text-[11px] font-semibold uppercase tracking-wider">Folders</span>
              </button>
              <div className={cn(
                "flex items-center gap-1 transition-opacity",
                isTouchDevice ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              )}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onCreateFolder?.()
                      }}
                      className={iconButtonClass}
                      aria-label="Create folder"
                    >
                      <Plus className="h-3 w-3 text-craft-muted hover:text-craft-secondary" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Create folder</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleSection('folders')
                      }}
                      className={iconButtonClass}
                      aria-label={sections.folders ? 'Collapse folders' : 'Expand folders'}
                      aria-expanded={sections.folders}
                      aria-controls="sidebar-folders-section"
                    >
                      <motion.div
                        animate={{ rotate: sections.folders ? 0 : -90 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown className="h-3 w-3 text-craft-muted" />
                      </motion.div>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {sections.folders ? 'Collapse' : 'Expand'}
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {sections.folders && (
                <motion.div
                  id="sidebar-folders-section"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  {/* Unsorted (notes without folder) */}
                  <button
                    onClick={() => {
                      router.push('/dashboard?folder=unsorted')
                      onFolderSelect?.(null)
                    }}
                    onDragOver={handleDragOver}
                    onDragEnter={(e) => handleDragEnter(e, null)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, null)}
                    className={cn(
                      'w-full h-[32px] flex items-center gap-2 px-2 pl-8 rounded-[10px] text-[13px] transition-colors',
                      selectedFolderId === null
                        ? 'bg-[var(--craft-bg-active)] text-[var(--craft-text-primary)] font-medium'
                        : 'text-craft-secondary hover:bg-[var(--craft-bg-hover)]',
                      dragOverFolderId === null && 'ring-2 ring-[var(--craft-accent)]/50 bg-[var(--craft-accent-light)]'
                    )}
                  >
                    <Inbox className="h-4 w-4 text-craft-muted" />
                    <span className="flex-1 text-left">Unsorted</span>
                  </button>

                  {/* Real folders from database */}
                  {folders.map((folder) => (
                    <div key={folder.id} className="group/folder relative">
                      {editingFolderId === folder.id ? (
                        // Inline edit mode
                        <div className="flex items-center gap-1 px-2 pl-8 h-[32px]">
                          <FolderIcon className="h-4 w-4 text-craft-muted shrink-0" />
                          <Input
                            aria-label="Folder name"
                            value={editingFolderName}
                            onChange={(e) => setEditingFolderName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                saveEditingFolder()
                              } else if (e.key === 'Escape') {
                                cancelEditingFolder()
                              }
                            }}
                            onBlur={saveEditingFolder}
                            autoFocus
                            className="h-6 text-[13px] px-1 py-0 flex-1"
                          />
                        </div>
                      ) : (
                        // Normal display mode
                        <button
                          onClick={() => {
                            router.push(`/dashboard?folder=${folder.id}`)
                            onFolderSelect?.(folder.id)
                          }}
                          onDragOver={handleDragOver}
                          onDragEnter={(e) => handleDragEnter(e, folder.id)}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, folder.id)}
                          className={cn(
                            'w-full h-[32px] flex items-center gap-2 px-2 pl-8 rounded-[10px] text-[13px] transition-colors',
                            selectedFolderId === folder.id
                              ? 'bg-[var(--craft-bg-active)] text-[var(--craft-text-primary)] font-medium'
                              : 'text-craft-secondary hover:bg-[var(--craft-bg-hover)]',
                            dragOverFolderId === folder.id && 'ring-2 ring-[var(--craft-accent)]/50 bg-[var(--craft-accent-light)]'
                          )}
                        >
                          <FolderIcon className="h-4 w-4 text-craft-muted" />
                          <span className="flex-1 text-left truncate">{folder.name}</span>
                        </button>
                      )}

                      {/* Dropdown menu for folder actions - only show when not editing */}
                      {editingFolderId !== folder.id && (onRenameFolder || onDeleteFolder) && (
                        <div className={cn(
                          "absolute right-1 top-1/2 -translate-y-1/2 transition-opacity",
                          isTouchDevice ? "opacity-100" : "opacity-0 group-hover/folder:opacity-100"
                        )}>
                          <DropdownMenu>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <DropdownMenuTrigger asChild>
                                  <button
                                    onClick={(e) => e.stopPropagation()}
                                    className={iconButtonClass}
                                    aria-label="Folder actions"
                                  >
                                    <MoreHorizontal className="h-3.5 w-3.5 text-craft-muted" />
                                  </button>
                                </DropdownMenuTrigger>
                              </TooltipTrigger>
                              <TooltipContent side="left">Folder actions</TooltipContent>
                            </Tooltip>
                            <DropdownMenuContent align="end" className="w-32">
                              {onRenameFolder && (
                                <DropdownMenuItem onClick={() => startEditingFolder(folder)}>
                                  <Pencil className="h-3.5 w-3.5 mr-2" />
                                  Rename
                                </DropdownMenuItem>
                              )}
                              {onDeleteFolder && (
                                <DropdownMenuItem
                                  onClick={() => handleDeleteFolder(folder.id, folder.name)}
                                  className="text-red-600 focus:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      )}
                    </div>
                  ))}

                  {folders.length === 0 && (
                    <EmptyState compact title="Create folders to organize" />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Tags Section */}
          <div className="space-y-0.5">
            <div className="w-full flex items-center justify-between px-2 py-1 group">
              <button
                onClick={() => toggleSection('tags')}
                aria-expanded={sections.tags}
                aria-controls="sidebar-tags-section"
                className="flex items-center gap-2 text-craft-muted group-hover:text-craft-secondary transition-colors"
              >
                <Hash className="h-3.5 w-3.5" />
                <span className="text-[11px] font-semibold uppercase tracking-wider">Tags</span>
              </button>
              <div className={cn(
                "flex items-center gap-1 transition-opacity",
                isTouchDevice ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              )}>
                {isMounted ? (
                  <Popover open={isTagPopoverOpen} onOpenChange={setIsTagPopoverOpen}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <PopoverTrigger asChild>
                          <button
                            onClick={(e) => e.stopPropagation()}
                            className={iconButtonClass}
                            aria-label="Create tag"
                            disabled={isCreatingTag}
                          >
                            <Plus className="h-3 w-3 text-craft-muted hover:text-craft-secondary" />
                          </button>
                        </PopoverTrigger>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">Create tag</TooltipContent>
                    </Tooltip>
                    <PopoverContent
                      align="end"
                      className="w-64 p-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="space-y-2">
                        <div className="text-xs font-medium text-craft-secondary">New tag</div>
                        <Input
                          aria-label="Tag name"
                          value={newTagName}
                          onChange={(e) => setNewTagName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              handleCreateTag()
                            } else if (e.key === 'Escape') {
                              setIsTagPopoverOpen(false)
                            }
                          }}
                          placeholder="Tag name"
                          className="h-8 text-xs"
                          disabled={isCreatingTag}
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {TAG_COLORS.map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setNewTagColor(color)}
                              className={cn(
                                'h-4 w-4 rounded-full border',
                                newTagColor === color ? 'border-black/40' : 'border-transparent'
                              )}
                              style={{ backgroundColor: color }}
                              aria-label={`Select ${color === '#22c55e' ? 'Green' : color === '#3b82f6' ? 'Blue' : color === '#f59e0b' ? 'Amber' : color === '#ec4899' ? 'Pink' : color === '#8b5cf6' ? 'Violet' : color === '#06b6d4' ? 'Cyan' : color === '#ef4444' ? 'Red' : color === '#10b981' ? 'Emerald' : color}`}
                            />
                          ))}
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setIsTagPopoverOpen(false)}
                            className="text-xs text-craft-muted hover:text-craft-secondary"
                          >
                            Cancel
                          </button>
                          <Button
                            onClick={handleCreateTag}
                            disabled={!newTagName.trim() || isCreatingTag}
                            className="h-7 px-3 text-xs"
                          >
                            Create
                          </Button>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                ) : (
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className={iconButtonClass}
                    aria-label="Create tag"
                    disabled={isCreatingTag}
                  >
                    <Plus className="h-3 w-3 text-craft-muted hover:text-craft-secondary" />
                  </button>
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleSection('tags')
                      }}
                      className={iconButtonClass}
                      aria-label={sections.tags ? 'Collapse tags' : 'Expand tags'}
                      aria-expanded={sections.tags}
                      aria-controls="sidebar-tags-section"
                    >
                      <motion.div
                        animate={{ rotate: sections.tags ? 0 : -90 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown className="h-3 w-3 text-craft-muted" />
                      </motion.div>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {sections.tags ? 'Collapse' : 'Expand'}
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {sections.tags && (
                <motion.div
                  id="sidebar-tags-section"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  {tags.length > 0 ? (
                    <div className="space-y-0.5 mt-1">
                      {tags.slice(0, 8).map((tag, index) => (
                        <button
                          key={tag.id}
                          onClick={() => {
                            const newTagId = selectedTagId === tag.id ? null : tag.id
                            if (newTagId === null) {
                              router.push('/dashboard')
                            } else {
                              router.push(`/dashboard?tag=${newTagId}`)
                            }
                            onTagSelect?.(newTagId)
                          }}
                          className={cn(
                            'w-full flex items-center gap-2 px-2 h-[32px] pl-8 rounded-[10px] transition-colors duration-150',
                            'text-[13px]',
                            selectedTagId === tag.id
                              ? 'bg-[var(--craft-bg-active)] text-[var(--craft-text-primary)] font-medium'
                              : 'text-[var(--craft-text-secondary)] hover:bg-[var(--craft-bg-hover)] hover:text-[var(--craft-text-primary)]'
                          )}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: tag.color || defaultTagColors[index % defaultTagColors.length] }}
                          />
                          <span className="truncate">{tag.name}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <EmptyState compact title="Pin your key tags for quick access" />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Toolbar */}
        <div className="p-2 border-t border-white/30 bg-transparent">
          <button
            onClick={() => toast('Desktop app coming soon!', { description: 'Stay tuned for updates.' })}
            className={cn(
              'w-full flex items-center gap-3 px-2 py-1.5 rounded-[10px] text-[13px] font-medium',
              'text-[var(--craft-text-secondary)] hover:bg-[var(--craft-bg-hover)] hover:text-[var(--craft-text-primary)]',
              'transition-colors duration-150'
            )}
          >
            <Download className="h-4 w-4 opacity-70" />
            <span>Get Desktop App</span>
            <span className="ml-auto text-[10px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full">Soon</span>
          </button>
          <Link
            href="/settings"
            className={cn(
              'flex items-center gap-3 px-2 py-1.5 rounded-[10px] text-[13px] font-medium',
              'text-[var(--craft-text-secondary)] hover:bg-[var(--craft-bg-hover)] hover:text-[var(--craft-text-primary)]',
              'transition-colors duration-150'
            )}
          >
            <Settings className="h-4 w-4 opacity-70" />
            <span>Settings</span>
          </Link>
        </div>
      </div>
    </aside>
  )
}

export default DashboardSidebar

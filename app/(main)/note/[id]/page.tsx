'use client'

import { useEffect, useState, useCallback, use, Suspense, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import {
  Check,
  Loader2,
  AlertCircle,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useHeaderContext } from '@/lib/contexts/header-context'
import { useSidebarStore } from '@/lib/store/sidebar-store'
import type { TiptapEditorRef } from '@/components/business/TiptapEditor'

// Editor skeleton component
function EditorSkeleton() {
  return (
    <div className="w-full min-h-[500px] space-y-4">
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  )
}

// Lazy load TiptapEditor with forwardRef support
const TiptapEditor = dynamic(
  () => import('@/components/business/TiptapEditor').then(mod => {
    const Component = mod.TiptapEditor
    return Component
  }),
  { ssr: false }
)
import { AIChatPanel } from '@/components/business/AIChatPanel'
import { TagInput } from '@/components/business/TagInput'
import { CoverImage } from '@/components/business/CoverImage'
import { useAuthStore } from '@/lib/store/auth-store'
import { useNotesStore } from '@/lib/store/notes-store'
import {
  getNote as fetchNoteFromServer,
  getChildNotes as fetchChildNotes,
  updateNoteStyle,
  updateNoteCover,
  updateNotePageWidth,
} from '@/lib/notes/actions'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { CraftEditorCard } from '@/components/business/CraftEditorCard'
import { VersionHistoryPanel } from '@/components/business/VersionHistoryPanel'
import { StyleSidebar } from '@/components/business/StyleSidebar'
import { EditorIconToolbar } from '@/components/business/EditorIconToolbar'
import { SubpageCards } from '@/components/business/SubpageCards'
import { useKeyboardShortcuts, createEditorShortcuts } from '@/hooks/useKeyboardShortcuts'
import type { Note, Tag, NoteStyleConfig, PageWidth, BackdropConfig } from '@/lib/database.types'
import { DEFAULT_STYLE_CONFIG, DEFAULT_BACKDROP_CONFIG } from '@/lib/database.types'

// Backdrop solid color definitions
const BACKDROP_SOLID_STYLES: Record<string, React.CSSProperties> = {
  default: { background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)' },
  sky: { background: 'linear-gradient(180deg, #E3F2FD 0%, #F0F7FF 100%)' },
  lavender: { background: 'linear-gradient(180deg, #EDE7F6 0%, #F8F5FF 100%)' },
  mint: { background: 'linear-gradient(180deg, #E8F5E9 0%, #F5FFF6 100%)' },
  sand: { background: 'linear-gradient(180deg, #FFF8E1 0%, #FFFDF5 100%)' },
  rose: { background: 'linear-gradient(180deg, #FCE4EC 0%, #FFF5F8 100%)' },
}

// Backdrop texture definitions
const BACKDROP_TEXTURE_STYLES: Record<string, React.CSSProperties> = {
  paper: {
    backgroundColor: '#FDFBF7',
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
  },
  canvas: {
    backgroundColor: '#FAF9F6',
    backgroundImage: 'linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px)',
    backgroundSize: '4px 4px',
  },
  linen: {
    backgroundColor: '#F8F6F1',
    backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.015) 2px, rgba(0,0,0,0.015) 4px), repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.015) 2px, rgba(0,0,0,0.015) 4px)',
  },
  grain: {
    backgroundColor: '#FAFAFA',
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='turbulence' baseFrequency='0.7' numOctaves='3' seed='15' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)' opacity='0.05'/%3E%3C/svg%3E")`,
  },
  marble: {
    background: 'linear-gradient(135deg, #FAFAFA 0%, #F5F5F5 25%, #FAFAFA 50%, #F0F0F0 75%, #FAFAFA 100%)',
  },
}

// Backdrop image presets
const BACKDROP_IMAGE_STYLES: Record<string, React.CSSProperties> = {
  'gradient-mesh': {
    background: `
      radial-gradient(at 40% 20%, rgba(147, 197, 253, 0.3) 0px, transparent 50%),
      radial-gradient(at 80% 0%, rgba(167, 139, 250, 0.25) 0px, transparent 50%),
      radial-gradient(at 0% 50%, rgba(196, 181, 253, 0.2) 0px, transparent 50%),
      radial-gradient(at 80% 50%, rgba(134, 239, 172, 0.2) 0px, transparent 50%),
      radial-gradient(at 0% 100%, rgba(253, 186, 116, 0.25) 0px, transparent 50%),
      radial-gradient(at 80% 100%, rgba(252, 165, 165, 0.2) 0px, transparent 50%),
      linear-gradient(180deg, #FAFAFA 0%, #FFFFFF 100%)
    `,
  },
  waves: {
    background: `
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3E%3Cpath fill='%23E0E7FF' fill-opacity='0.5' d='M0,160L48,170.7C96,181,192,203,288,186.7C384,171,480,117,576,112C672,107,768,149,864,165.3C960,181,1056,171,1152,144C1248,117,1344,75,1392,53.3L1440,32L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z'%3E%3C/path%3E%3C/svg%3E") no-repeat top center,
      linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)
    `,
    backgroundSize: '100% auto, 100% 100%',
  },
  clouds: {
    background: `
      radial-gradient(ellipse 100% 50% at 50% 0%, rgba(255, 255, 255, 0.9) 0%, transparent 70%),
      radial-gradient(ellipse 80% 40% at 20% 20%, rgba(255, 255, 255, 0.8) 0%, transparent 60%),
      radial-gradient(ellipse 60% 30% at 80% 30%, rgba(255, 255, 255, 0.7) 0%, transparent 60%),
      linear-gradient(180deg, #E3F2FD 0%, #F5FAFF 50%, #FFFFFF 100%)
    `,
  },
  aurora: {
    background: `
      linear-gradient(180deg,
        rgba(134, 239, 172, 0.15) 0%,
        rgba(147, 197, 253, 0.1) 25%,
        rgba(196, 181, 253, 0.1) 50%,
        rgba(252, 165, 165, 0.08) 75%,
        transparent 100%),
      linear-gradient(180deg, #F0FDF4 0%, #FFFFFF 100%)
    `,
  },
  grid: {
    backgroundColor: '#FAFAFA',
    backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 0, 0, 0.03) 1px, transparent 1px)',
    backgroundSize: '24px 24px',
  },
}

// Craft.do style photo-realistic backdrop themes with local assets
const buildBackdropImageSet = (name: string) =>
  `image-set(url("/backdrops/${name}.avif") type("image/avif") 1x, url("/backdrops/${name}.webp") type("image/webp") 1x, url("/backdrops/${name}.png") type("image/png") 1x)`

const BACKDROP_PHOTO_STYLES: Record<string, React.CSSProperties> = {
  // Winter forest with snow - warm pink sunset tones
  'winter-forest': {
    backgroundImage: buildBackdropImageSet('winter-forest'),
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  },
  // Ocean sunset - golden hour beach scene
  'ocean-sunset': {
    backgroundImage: buildBackdropImageSet('ocean-sunset'),
    backgroundSize: 'cover',
    backgroundPosition: 'center bottom',
  },
  // Mountain mist - misty mountain landscape
  'mountain-mist': {
    backgroundImage: buildBackdropImageSet('mountain-mist'),
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  },
  // Spring garden - cherry blossoms / flowers
  'spring-garden': {
    backgroundImage: buildBackdropImageSet('spring-garden'),
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  },
  // Night sky - starry night
  'night-sky': {
    backgroundImage: buildBackdropImageSet('night-sky'),
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  },
}

// Helper function to get backdrop inline style
function getBackdropStyle(backdrop: BackdropConfig): React.CSSProperties {
  if (backdrop.type === 'solid') {
    const color = backdrop.solidColor || 'default'
    if (typeof color === 'string' && color.startsWith('#')) {
      return { background: color }
    }
    return BACKDROP_SOLID_STYLES[color] || BACKDROP_SOLID_STYLES.default
  }
  if (backdrop.type === 'texture') {
    const texture = backdrop.texture || 'paper'
    return BACKDROP_TEXTURE_STYLES[texture] || BACKDROP_TEXTURE_STYLES.paper
  }
  if (backdrop.type === 'image') {
    if (backdrop.customImage) {
      return {
        backgroundImage: `url(${backdrop.customImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    }
    const preset = backdrop.presetImage || 'gradient-mesh'
    return BACKDROP_IMAGE_STYLES[preset] || BACKDROP_IMAGE_STYLES['gradient-mesh']
  }
  // Photo-realistic themes (Craft.do style)
  if (backdrop.type === 'photo') {
    const theme = backdrop.photoTheme || 'winter-forest'
    return BACKDROP_PHOTO_STYLES[theme] || BACKDROP_PHOTO_STYLES['winter-forest']
  }
  return BACKDROP_SOLID_STYLES.default
}

interface EditorPageProps {
  params: Promise<{ id: string }>
}

export default function EditorPage({ params }: EditorPageProps) {
  const { id } = use(params)
  const router = useRouter()
  const { isLoading: authLoading } = useAuthStore()
  const { getNote, updateNote, addNote } = useNotesStore()
  const { refreshStarred } = useSidebarStore()
  const { setEditorProps, setBackdropStyle } = useHeaderContext()

  const [note, setNote] = useState<Note | null>(null)
  const [isLoadingNote, setIsLoadingNote] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [tags, setTags] = useState<Tag[]>([])
  const [styleConfig, setStyleConfig] = useState<NoteStyleConfig>(DEFAULT_STYLE_CONFIG)
  const [coverImage, setCoverImage] = useState<string | null>(null)
  const [pageWidth, setPageWidth] = useState<PageWidth>('normal')
  const [isFocusMode, setIsFocusMode] = useState(false)
  const [isStyleSidebarOpen, setIsStyleSidebarOpen] = useState(false)
  const [isStarred, setIsStarred] = useState(false)
  const [isTagInputFocused, setIsTagInputFocused] = useState(false)
  const [shareAccess, setShareAccess] = useState<'private' | 'link' | 'public'>('private')
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ id: string; title: string }>>([])
  const [childNotes, setChildNotes] = useState<Note[]>([])
  const [isLoadingChildren, setIsLoadingChildren] = useState(false)
  const [isVersionHistoryOpen, setIsVersionHistoryOpen] = useState(false)

  // Ref for TiptapEditor to access its methods
  const editorRef = useRef<TiptapEditorRef>(null)
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleTitleChange = useCallback((value: string) => {
    setTitle(value)
    setHasUnsavedChanges(true)
  }, [])

  const handleContentChange = useCallback((value: string) => {
    setContent(value)
    setHasUnsavedChanges(true)
  }, [])

  // Load note from store or server
  useEffect(() => {
    const loadNote = async () => {
      setIsLoadingNote(true)
      setLoadError(null)

      const storeNote = getNote(id)
      if (storeNote) {
        setNote(storeNote)
        setTitle(storeNote.title)
        setContent(storeNote.content || '')
        if (storeNote.style_config) {
          setStyleConfig(storeNote.style_config as unknown as NoteStyleConfig)
        }
        setCoverImage(storeNote.cover_image || null)
        setPageWidth((storeNote.page_width as PageWidth) || 'normal')
        setIsStarred(storeNote.is_starred || false)
        setIsLoadingNote(false)
        return
      }

      const result = await fetchNoteFromServer(id)
      if (result.success) {
        if (result.data) {
          setNote(result.data)
          setTitle(result.data.title)
          setContent(result.data.content || '')
          if (result.data.style_config) {
            setStyleConfig(result.data.style_config as unknown as NoteStyleConfig)
          }
          setCoverImage(result.data.cover_image || null)
          setPageWidth((result.data.page_width as PageWidth) || 'normal')
          setIsStarred(result.data.is_starred || false)
        } else {
          setLoadError('Note not found')
        }
      } else {
        setLoadError(result.error)
      }
      setIsLoadingNote(false)
    }

    if (!authLoading) {
      loadNote()
    }
  }, [id, authLoading, getNote])

  // Redirect if note not found
  useEffect(() => {
    if (!authLoading && !isLoadingNote && !note && loadError) {
      const timer = setTimeout(() => {
        router.push('/dashboard')
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [note, authLoading, isLoadingNote, loadError, router])

  // Track view for Smart Recall
  useEffect(() => {
    if (note && !isLoadingNote) {
      fetch('/api/recall/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noteId: note.id }),
      }).catch(() => {})
    }
  }, [note?.id, isLoadingNote])

  // Load tags for this note
  useEffect(() => {
    const fetchTags = async () => {
      if (!note) return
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

  // Load breadcrumbs path for this note
  useEffect(() => {
    if (authLoading) return
    let isActive = true

    const fetchPath = async () => {
      try {
        const response = await fetch(`/api/notes/${id}/path`)
        if (!response.ok) {
          if (isActive) setBreadcrumbs([])
          return
        }
        const data = await response.json()
        if (isActive) {
          setBreadcrumbs(Array.isArray(data.path) ? data.path : [])
        }
      } catch {
        if (isActive) setBreadcrumbs([])
      }
    }

    fetchPath()
    return () => {
      isActive = false
    }
  }, [id, authLoading])

  // Keep current breadcrumb title in sync with local edits
  useEffect(() => {
    setBreadcrumbs((prev) => {
      if (prev.length === 0) return prev
      const last = prev[prev.length - 1]
      if (last.id !== id || last.title === title) return prev
      const next = [...prev]
      next[next.length - 1] = { ...last, title }
      return next
    })
  }, [title, id])

  // Load child notes for this note
  useEffect(() => {
    let isActive = true

    const loadChildren = async () => {
      if (!note) return
      setIsLoadingChildren(true)
      const result = await fetchChildNotes(note.id)
      if (!isActive) return
      if (result.success) {
        setChildNotes(result.data)
      } else {
        setChildNotes([])
      }
      setIsLoadingChildren(false)
    }

    loadChildren()
    return () => {
      isActive = false
    }
  }, [note?.id])

  // Auto-save with debounce
  const saveNote = useCallback(async () => {
    if (!note) return

    setIsSaving(true)
    const success = await updateNote(id, { title: title || 'Untitled', content })

    setIsSaving(false)
    if (success) {
      setLastSaved(new Date())
      setHasUnsavedChanges(false)
      setNote((prev) =>
        prev
          ? {
            ...prev,
            title: title || 'Untitled',
            content,
            updated_at: new Date().toISOString(),
          }
          : null
      )
    }
  }, [id, title, content, updateNote, note])

  // Handle style config change
  const handleStyleChange = useCallback(async (newConfig: NoteStyleConfig) => {
    setStyleConfig(newConfig)
    if (note) {
      await updateNoteStyle(note.id, newConfig)
    }
  }, [note])

  // Handle cover image change
  const handleCoverChange = useCallback(async (url: string | null) => {
    setCoverImage(url)
    if (note) {
      await updateNoteCover(note.id, url)
    }
  }, [note])

  // Handle page width change
  const handlePageWidthChange = useCallback(async (width: PageWidth) => {
    setPageWidth(width)
    if (note) {
      await updateNotePageWidth(note.id, width)
    }
  }, [note])

  // Focus mode handlers
  const handleEnterFocus = useCallback(() => setIsFocusMode(true), [])
  const handleExitFocus = useCallback(() => setIsFocusMode(false), [])
  const handleToggleFocus = useCallback(() => setIsFocusMode(prev => !prev), [])

  // Toolbar action handlers
  const handleInsertBlock = useCallback((blockType: string) => {
    editorRef.current?.insertBlock(blockType)
  }, [])

  const handleFormatText = useCallback((format: string) => {
    editorRef.current?.formatText(format)
  }, [])

  const handleInsertTimestamp = useCallback(() => {
    editorRef.current?.insertTimestamp()
  }, [])

  const handleToggleTags = useCallback(() => {
    setIsTagInputFocused(prev => !prev)
    // Scroll to tag input area
    const tagInput = document.querySelector('[data-tag-input]')
    if (tagInput) {
      tagInput.scrollIntoView({ behavior: 'smooth', block: 'center' })
      // Focus the input after scroll
      setTimeout(() => {
        const input = tagInput.querySelector('input')
        input?.focus()
      }, 300)
    }
  }, [])

  const handleTogglePageWidth = useCallback(() => {
    const newWidth = pageWidth === 'normal' ? 'wide' : 'normal'
    handlePageWidthChange(newWidth)
  }, [pageWidth, handlePageWidthChange])

  const handleRestoreVersion = useCallback(async (versionId: string) => {
    try {
      const res = await fetch(`/api/notes/${id}/versions`)
      if (!res.ok) return
      const data = await res.json()
      const version = (data.versions || []).find((v: { id: string }) => v.id === versionId)
      if (!version) return

      toast.success(`Restored to version ${version.version_number}`)
      setIsVersionHistoryOpen(false)
    } catch (error) {
      console.error('Failed to restore version:', error)
      toast.error('Failed to restore version')
    }
  }, [id])

  // Set header props for unified header
  useEffect(() => {
    if (!note) {
      setEditorProps(null)
      return
    }

    setEditorProps({
      title,
      breadcrumbs,
      onTitleChange: handleTitleChange,
      isSaving,
      hasUnsavedChanges,
      lastSaved,
      isStarred,
      onStarToggle: async () => {
        const newStarred = !isStarred
        setIsStarred(newStarred)
        try {
          await fetch(`/api/notes/${id}/star`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ starred: newStarred }),
          })
          await refreshStarred()
        } catch (error) {
          console.error('Failed to toggle star:', error)
          toast.error('Failed to update star status')
          setIsStarred(!newStarred)
        }
      },
      onStyleToggle: () => setIsStyleSidebarOpen(!isStyleSidebarOpen),
      shareAccess,
      onShareAccessChange: () => {
        toast('Sharing coming soon', { description: 'This feature is not yet available.' })
      },
      onCopyLink: async () => {
        const shareUrl = `${window.location.origin}/note/${id}`
        try {
          await navigator.clipboard.writeText(shareUrl)
        } catch {
          prompt('Copy this link:', shareUrl)
        }
      },
      onEmailShare: () => {
        const shareUrl = `${window.location.origin}/note/${id}`
        const subject = encodeURIComponent(`Check out: ${title || 'Untitled'}`)
        const body = encodeURIComponent(`I wanted to share this note with you:\n\n${shareUrl}`)
        window.open(`mailto:?subject=${subject}&body=${body}`)
      },
      notificationsEnabled,
      onToggleNotifications: () => {
        toast('Notifications coming soon', { description: 'This feature is not yet available.' })
      },
      onCreateChild: async () => {
        try {
          const newId = await addNote({
            title: 'Untitled',
            content: '',
            parent_note_id: id,
          })
          if (newId) {
            router.push(`/note/${newId}`)
          }
        } catch (error) {
          console.error('Failed to create child note:', error)
          toast.error('Failed to create child note')
        }
      },
      onVersionHistory: () => setIsVersionHistoryOpen(true),
      onExport: () => {
        const markdown = `# ${title || 'Untitled'}\n\n${content}`
        const blob = new Blob([markdown], { type: 'text/markdown' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${title || 'Untitled'}.md`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      },
      onDuplicate: async () => {
        try {
          const res = await fetch('/api/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: `${title || 'Untitled'} (Copy)`,
              content: content,
            }),
          })
          if (res.ok) {
            const data = await res.json()
            router.push(`/note/${data.id}`)
          }
        } catch (error) {
          console.error('Failed to duplicate note:', error)
          toast.error('Failed to duplicate note')
        }
      },
      onDelete: async () => {
        if (confirm('Move this note to trash?')) {
          try {
            await fetch(`/api/notes/${id}/trash`, { method: 'POST' })
            await refreshStarred()
            router.push('/dashboard')
            toast.success('Note moved to trash')
          } catch (error) {
            console.error('Failed to trash note:', error)
            toast.error('Failed to move note to trash')
          }
        }
      },
    })

    // Cleanup on unmount
    return () => setEditorProps(null)
  }, [
    note,
    title,
    breadcrumbs,
    isSaving,
    hasUnsavedChanges,
    lastSaved,
    isStarred,
    isStyleSidebarOpen,
    isVersionHistoryOpen,
    shareAccess,
    notificationsEnabled,
    content,
    id,
    router,
    refreshStarred,
    addNote,
    setEditorProps,
  ])

  // Keyboard shortcuts
  const shortcuts = createEditorShortcuts({
    onSave: saveNote,
    onToggleLeftSidebar: () => {},
    onToggleRightSidebar: () => setIsStyleSidebarOpen(prev => !prev),
    onSearch: () => {},
    onFocusMode: handleToggleFocus,
    onTogglePageWidth: handleTogglePageWidth,
    isFocusMode,
  })

  shortcuts.push({
    key: 'Escape',
    action: handleExitFocus,
    description: 'Exit focus mode',
    when: () => isFocusMode,
  })

  useKeyboardShortcuts({ shortcuts, enabled: !!note })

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

  // Set backdrop style in context for layout to render
  useEffect(() => {
    setBackdropStyle(getBackdropStyle(styleConfig.backdrop || DEFAULT_BACKDROP_CONFIG))
    return () => setBackdropStyle(null)
  }, [styleConfig.backdrop, setBackdropStyle])

  // Loading state
  if (authLoading || isLoadingNote) {
    return (
      <div className="bg-[color:var(--craft-bg-primary)] min-h-full flex flex-col">
        <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
          <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <Skeleton className="h-10 w-10" />
              <Skeleton className="h-8 flex-1 max-w-md" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-10 w-40" />
            </div>
          </div>
        </div>
        <div className="flex-1 container mx-auto px-4 py-6">
          <EditorSkeleton />
        </div>
      </div>
    )
  }

  // Error state
  if (loadError) {
    return (
      <div className="bg-[color:var(--craft-bg-primary)] min-h-full flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">{loadError}</h2>
            <p className="text-muted-foreground mb-4">Redirecting to dashboard...</p>
            <Button variant="outline" asChild>
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (!note) return null

  const saveStatus = isSaving ? (
    <span className="flex items-center gap-1.5 text-muted-foreground">
      <Loader2 className="h-3 w-3 animate-spin" />
      Saving...
    </span>
  ) : hasUnsavedChanges ? (
    <span className="text-muted-foreground">Unsaved changes</span>
  ) : lastSaved ? (
    <span className="flex items-center gap-1.5 text-primary">
      <Check className="h-3 w-3" />
      Saved
    </span>
  ) : null

  // Focus mode UI
  if (isFocusMode) {
    return (
      <div className="fixed inset-0 bg-background z-50 flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
          <Input
            id="note-title-focus"
            name="note-title-focus"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            onBlur={handleEditorBlur}
            placeholder="Note title..."
            className="text-2xl font-semibold border-0 bg-transparent focus-visible:ring-0 px-0 h-auto max-w-2xl"
          />
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{saveStatus}</span>
            <Button variant="ghost" size="sm" onClick={handleExitFocus} className="gap-2">
              <X className="h-4 w-4" />
              Exit Focus
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="h-full max-w-4xl mx-auto px-6 py-8">
            <Suspense fallback={<EditorSkeleton />}>
              <TiptapEditor
                content={content}
                onChange={handleContentChange}
                onBlur={handleEditorBlur}
                autoFocus
              />
            </Suspense>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-full">
      {/* Editor content area - Scrollable */}
      {/* On mobile, StyleSidebar is overlay mode so no margin needed */}
      <div
        className={cn(
          'min-h-full',
          isStyleSidebarOpen && 'lg:mr-[320px]'
        )}
      >
          {/* Content wrapper with top/bottom spacing */}
          <div className="flex flex-col items-center px-6 lg:px-8 pt-8 lg:pt-10 pb-20 min-h-full">
          {/* Card - height adapts to content, extends to fill available space */}
          <div className={cn(
            'w-full flex-1 flex flex-col',
            pageWidth === 'wide' ? 'max-w-5xl' : 'max-w-4xl'
          )}>
            <CraftEditorCard
              documentColor={styleConfig.documentColor}
              textColor={styleConfig.textColor}
              largeRadius={true}
              className="flex-1"
            >
              {coverImage && (
                <div className="mb-6 -mx-12 -mt-10 rounded-t-2xl overflow-hidden">
                  <CoverImage imageUrl={coverImage} onImageChange={handleCoverChange} />
                </div>
              )}

              <div className="mb-4" data-tag-input>
                <TagInput
                  noteId={id}
                  selectedTags={tags}
                  onTagsChange={setTags}
                />
              </div>

              {!isLoadingChildren && childNotes.length > 0 && (
                <div className="mb-4">
                  <SubpageCards notes={childNotes} />
                </div>
              )}

              {/* Editor area - fills remaining space in card */}
              <div
                className={cn(
                  'flex-1',
                  `doc-font-${styleConfig.fontFamily}`
                )}
                style={{ color: styleConfig.textColor || undefined }}
              >
                <Suspense fallback={<EditorSkeleton />}>
                  <TiptapEditor
                    ref={editorRef}
                    content={content}
                    onChange={handleContentChange}
                    onBlur={handleEditorBlur}
                    autoFocus
                    placeholder="Start writing... (Type # for headings, / for commands)"
                    textColor={styleConfig.textColor}
                    className="min-h-[400px]"
                  />
                </Suspense>
              </div>
            </CraftEditorCard>
          </div>
        </div>
      </div>

      {/* Right side Icon Toolbar */}
      <EditorIconToolbar
        isStylePanelOpen={isStyleSidebarOpen}
        onToggleStylePanel={() => setIsStyleSidebarOpen(!isStyleSidebarOpen)}
        pageWidth={pageWidth}
        onTogglePageWidth={handleTogglePageWidth}
        onEnterFocusMode={handleEnterFocus}
        onShowKeyboardShortcuts={() => {}}
        onInsertBlock={handleInsertBlock}
        onFormatText={handleFormatText}
        onInsertTimestamp={handleInsertTimestamp}
        onToggleTags={handleToggleTags}
        onCreateChild={async () => {
          try {
            const newId = await addNote({
              title: 'Untitled',
              content: '',
              parent_note_id: id,
            })
            if (newId) {
              router.push(`/note/${newId}`)
            }
          } catch (error) {
            console.error('Failed to create child note:', error)
          }
        }}
        tags={tags}
      />

      {/* AI Chat Panel */}
      <AIChatPanel noteTitle={title} noteContent={content} />

      {/* Style Sidebar */}
      <StyleSidebar
        isOpen={isStyleSidebarOpen}
        onToggle={() => setIsStyleSidebarOpen(!isStyleSidebarOpen)}
        config={styleConfig}
        onChange={handleStyleChange}
        pageWidth={pageWidth}
        onPageWidthChange={handlePageWidthChange}
        coverImage={coverImage}
        onCoverImageChange={handleCoverChange}
      />

      {/* Version History Panel */}
      <VersionHistoryPanel
        noteId={id}
        isOpen={isVersionHistoryOpen}
        onClose={() => setIsVersionHistoryOpen(false)}
        onRestore={handleRestoreVersion}
      />
    </div>
  )
}

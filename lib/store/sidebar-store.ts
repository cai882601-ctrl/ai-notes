import { create } from 'zustand'
import type { Tag, Folder, Note } from '@/lib/database.types'

interface SidebarState {
  tags: Tag[]
  folders: Folder[]
  starredNotes: Note[]
  isLoading: boolean
  hasLoaded: boolean
  loadSidebarData: () => Promise<void>
  refreshTags: () => Promise<void>
  refreshFolders: () => Promise<void>
  refreshStarred: () => Promise<void>
}

const fetchTags = async () => {
  const response = await fetch('/api/tags')
  if (!response.ok) return []
  const data = await response.json()
  return data.tags || []
}

const fetchFolders = async () => {
  const response = await fetch('/api/folders')
  if (!response.ok) return []
  const data = await response.json()
  return data.folders || []
}

const fetchStarred = async () => {
  const response = await fetch('/api/notes/starred')
  if (!response.ok) return []
  const data = await response.json()
  return data.notes || []
}

export const useSidebarStore = create<SidebarState>()((set, get) => ({
  tags: [],
  folders: [],
  starredNotes: [],
  isLoading: false,
  hasLoaded: false,

  loadSidebarData: async () => {
    const { hasLoaded, isLoading } = get()
    if (hasLoaded || isLoading) return

    set({ isLoading: true })
    const current = get()

    const [tags, folders, starredNotes] = await Promise.all([
      fetchTags().catch(() => current.tags),
      fetchFolders().catch(() => current.folders),
      fetchStarred().catch(() => current.starredNotes),
    ])

    set({
      tags,
      folders,
      starredNotes,
      isLoading: false,
      hasLoaded: true,
    })
  },

  refreshTags: async () => {
    try {
      const tags = await fetchTags()
      set({ tags, hasLoaded: true })
    } catch (error) {
      console.error('Failed to refresh tags:', error)
    }
  },

  refreshFolders: async () => {
    try {
      const folders = await fetchFolders()
      set({ folders, hasLoaded: true })
    } catch (error) {
      console.error('Failed to refresh folders:', error)
    }
  },

  refreshStarred: async () => {
    try {
      const starredNotes = await fetchStarred()
      set({ starredNotes, hasLoaded: true })
    } catch (error) {
      console.error('Failed to refresh starred notes:', error)
    }
  },
}))

import { create } from 'zustand'
import type { Note } from '@/lib/database.types'
import {
  getNotes as fetchNotes,
  createNote as serverCreateNote,
  updateNote as serverUpdateNote,
  deleteNote as serverDeleteNote,
} from '@/lib/notes/actions'

interface NotesState {
  notes: Note[]
  isLoading: boolean
  error: string | null

  // Actions
  loadNotes: () => Promise<void>
  addNote: (data: {
    title: string
    content: string
    folder_id?: string | null
    parent_note_id?: string | null
  }) => Promise<string | null>
  updateNote: (id: string, updates: { title?: string; content?: string }) => Promise<boolean>
  deleteNote: (id: string) => Promise<boolean>
  getNote: (id: string) => Note | undefined
  clearError: () => void
}

export const useNotesStore = create<NotesState>()((set, get) => ({
  notes: [],
  isLoading: false,
  error: null,

  loadNotes: async () => {
    set({ isLoading: true, error: null })

    const result = await fetchNotes()

    if (result.success) {
      set({ notes: result.data, isLoading: false })
    } else {
      set({ error: result.error, isLoading: false })
    }
  },

  addNote: async (data) => {
    set({ isLoading: true, error: null })

    const result = await serverCreateNote(data)

    if (result.success) {
      // Add the new note to the beginning of the list
      set((state) => ({
        notes: [result.data, ...state.notes],
        isLoading: false,
      }))
      return result.data.id
    } else {
      set({ error: result.error, isLoading: false })
      return null
    }
  },

  updateNote: async (id, updates) => {
    set({ isLoading: true, error: null })

    const result = await serverUpdateNote(id, updates)

    if (result.success) {
      // Update the note in the local state
      set((state) => ({
        notes: state.notes.map((note) =>
          note.id === id ? result.data : note
        ),
        isLoading: false,
      }))
      return true
    } else {
      set({ error: result.error, isLoading: false })
      return false
    }
  },

  deleteNote: async (id) => {
    set({ isLoading: true, error: null })

    const result = await serverDeleteNote(id)

    if (result.success) {
      // Remove the note from local state
      set((state) => ({
        notes: state.notes.filter((note) => note.id !== id),
        isLoading: false,
      }))
      return true
    } else {
      set({ error: result.error, isLoading: false })
      return false
    }
  },

  getNote: (id) => {
    return get().notes.find((note) => note.id === id)
  },

  clearError: () => {
    set({ error: null })
  },
}))

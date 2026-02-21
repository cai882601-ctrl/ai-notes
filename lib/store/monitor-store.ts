import { create } from 'zustand'
import type { MonitorTask, MonitorItem, MonitorReport } from '@/lib/database.types'

interface MonitorState {
  tasks: MonitorTask[]
  currentTask: MonitorTask | null
  items: MonitorItem[]
  reports: MonitorReport[]
  isLoading: boolean
  error: string | null
  filter: 'all' | 'running' | 'paused'
  itemsPage: number
  itemsTotal: number

  // Task actions
  loadTasks: () => Promise<void>
  loadTask: (id: string) => Promise<void>
  createTask: (data: { keyword: string; sources?: string[]; schedule_type?: string }) => Promise<string | null>
  updateTask: (id: string, updates: Partial<Pick<MonitorTask, 'keyword' | 'status' | 'sources' | 'schedule_type' | 'source_config'>>) => Promise<boolean>
  deleteTask: (id: string) => Promise<boolean>

  // Item actions
  loadItems: (taskId: string, page?: number) => Promise<void>

  // Report actions
  loadReports: (taskId: string) => Promise<void>

  // Batch actions
  selectedIds: Set<string>
  selectMode: boolean
  toggleSelectMode: () => void
  toggleSelect: (id: string) => void
  selectAll: (ids: string[]) => void
  clearSelection: () => void
  batchAction: (action: 'pause' | 'resume' | 'delete') => Promise<boolean>

  // UI actions
  setFilter: (filter: 'all' | 'running' | 'paused') => void
  clearError: () => void
}

export const useMonitorStore = create<MonitorState>()((set, get) => ({
  tasks: [],
  currentTask: null,
  items: [],
  reports: [],
  isLoading: false,
  error: null,
  filter: 'all',
  itemsPage: 1,
  itemsTotal: 0,

  loadTasks: async () => {
    set({ isLoading: true, error: null })
    try {
      const res = await fetch('/api/monitor/tasks')
      if (!res.ok) throw new Error('Failed to fetch tasks')
      const data = await res.json()
      set({ tasks: data.tasks, isLoading: false })
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
    }
  },

  loadTask: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      const res = await fetch(`/api/monitor/tasks/${id}`)
      if (!res.ok) throw new Error('Failed to fetch task')
      const data = await res.json()
      set({ currentTask: data.task, isLoading: false })
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
    }
  },

  createTask: async (data) => {
    set({ isLoading: true, error: null })
    try {
      const res = await fetch('/api/monitor/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Failed to create task')
      const result = await res.json()
      set((state) => ({
        tasks: [result.task, ...state.tasks],
        isLoading: false,
      }))
      return result.task.id
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
      return null
    }
  },

  updateTask: async (id, updates) => {
    set({ isLoading: true, error: null })
    try {
      const res = await fetch(`/api/monitor/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (!res.ok) throw new Error('Failed to update task')
      const result = await res.json()
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? result.task : t)),
        currentTask: state.currentTask?.id === id ? result.task : state.currentTask,
        isLoading: false,
      }))
      return true
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
      return false
    }
  },

  deleteTask: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const res = await fetch(`/api/monitor/tasks/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete task')
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id),
        isLoading: false,
      }))
      return true
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
      return false
    }
  },

  loadItems: async (taskId, page = 1) => {
    set({ isLoading: true, error: null })
    try {
      const res = await fetch(`/api/monitor/items?task_id=${taskId}&page=${page}&limit=20`)
      if (!res.ok) throw new Error('Failed to fetch items')
      const data = await res.json()
      set({
        items: data.items,
        itemsPage: page,
        itemsTotal: data.total,
        isLoading: false,
      })
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
    }
  },

  loadReports: async (taskId) => {
    set({ isLoading: true, error: null })
    try {
      const res = await fetch(`/api/monitor/reports?task_id=${taskId}`)
      if (!res.ok) throw new Error('Failed to fetch reports')
      const data = await res.json()
      set({ reports: data.reports, isLoading: false })
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
    }
  },

  // Batch selection
  selectedIds: new Set<string>(),
  selectMode: false,

  toggleSelectMode: () => set((state) => ({
    selectMode: !state.selectMode,
    selectedIds: new Set<string>(),
  })),

  toggleSelect: (id) => set((state) => {
    const next = new Set(state.selectedIds)
    if (next.has(id)) {
      next.delete(id)
    } else {
      next.add(id)
    }
    return { selectedIds: next }
  }),

  selectAll: (ids) => set({ selectedIds: new Set(ids) }),

  clearSelection: () => set({ selectedIds: new Set<string>() }),

  batchAction: async (action) => {
    const { selectedIds } = get()
    const taskIds = Array.from(selectedIds)
    if (taskIds.length === 0) return false

    set({ isLoading: true, error: null })
    try {
      const res = await fetch('/api/monitor/tasks/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, task_ids: taskIds }),
      })
      if (!res.ok) throw new Error('Batch operation failed')

      // Refresh task list after batch action
      const tasksRes = await fetch('/api/monitor/tasks')
      if (tasksRes.ok) {
        const data = await tasksRes.json()
        set({
          tasks: data.tasks,
          selectedIds: new Set<string>(),
          selectMode: false,
          isLoading: false,
        })
      } else {
        set({ isLoading: false })
      }
      return true
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
      return false
    }
  },

  setFilter: (filter) => set({ filter }),
  clearError: () => set({ error: null }),
}))

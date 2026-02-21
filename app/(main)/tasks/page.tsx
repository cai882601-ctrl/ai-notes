'use client'

import { useEffect, useMemo, useState, useCallback } from 'react'
import { CheckSquare, Circle, CheckCircle2, Plus, Calendar as CalendarIcon, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'
import { useNotesStore } from '@/lib/store/notes-store'
import { useRouter } from 'next/navigation'

interface Task {
  id: string
  text: string
  completed: boolean
  noteId: string
  noteTitle: string
  taskIndex: number
  dueDate?: string
}

export default function TasksPage() {
  const router = useRouter()
  const { notes, loadNotes, isLoading } = useNotesStore()
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all')
  const [togglingTasks, setTogglingTasks] = useState<Set<string>>(new Set())

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  const extractTasksFromHtml = (html: string, noteId: string, noteTitle: string): Task[] => {
    if (!html) return []

    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    const items = Array.from(doc.querySelectorAll('[data-type="taskItem"]'))

    return items.map((item, index) => {
      const checkbox = item.querySelector('input[type="checkbox"]') as HTMLInputElement | null
      const text = item.querySelector('p')?.textContent?.trim()
        || item.textContent?.trim()
        || ''

      return {
        id: `${noteId}-${index}`,
        text,
        completed: checkbox?.checked ?? item.getAttribute('data-checked') === 'true',
        noteId,
        noteTitle,
        taskIndex: index,
      }
    }).filter(task => task.text.length > 0)
  }

  const tasks = useMemo(() => {
    return notes.flatMap(note => (
      note.content
        ? extractTasksFromHtml(note.content, note.id, note.title || 'Untitled')
        : []
    ))
  }, [notes])

  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })

  const handleToggleTask = useCallback(async (task: Task) => {
    const taskKey = task.id
    if (togglingTasks.has(taskKey)) return

    setTogglingTasks(prev => new Set(prev).add(taskKey))
    try {
      const response = await fetch(`/api/notes/${task.noteId}/toggle-task`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskIndex: task.taskIndex, checked: !task.completed }),
      })
      if (response.ok) {
        await loadNotes()
      }
    } catch (error) {
      console.error('Failed to toggle task:', error)
    } finally {
      setTogglingTasks(prev => {
        const next = new Set(prev)
        next.delete(taskKey)
        return next
      })
    }
  }, [togglingTasks, loadNotes])

  const pendingCount = tasks.filter(t => !t.completed).length
  const completedCount = tasks.filter(t => t.completed).length

  return (
    <div className="flex-1 min-w-0 bg-[var(--craft-bg-primary)] min-h-[calc(100vh-64px)]">
      {/* Page Header */}
      <div className="px-6 py-4 border-b border-[var(--craft-border)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[var(--craft-accent-light)]">
              <CheckSquare className="h-5 w-5 text-[var(--craft-accent)]" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-[var(--craft-text-primary)]">Tasks</h1>
              <p className="text-sm text-[var(--craft-text-secondary)]">
                {pendingCount} pending · {completedCount} completed
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-6 py-3 border-b border-[var(--craft-border)]">
        <div className="flex gap-1 p-1 bg-[var(--craft-bg-secondary)] rounded-lg w-fit">
          {(['all', 'pending', 'completed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'px-4 py-1.5 text-sm font-medium rounded-md transition-all',
                filter === f
                  ? 'bg-[var(--craft-bg-card)] shadow-sm text-[var(--craft-text-primary)]'
                  : 'text-[var(--craft-text-secondary)] hover:text-[var(--craft-text-primary)]'
              )}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {f === 'all' && ` (${tasks.length})`}
              {f === 'pending' && ` (${pendingCount})`}
              {f === 'completed' && ` (${completedCount})`}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="p-6">
        {isLoading && notes.length === 0 ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-xl border border-[var(--craft-border)]">
                <Skeleton className="h-5 w-5 rounded-full mt-0.5" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredTasks.length > 0 ? (
          <div className="space-y-2">
            {filteredTasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className={cn(
                  'flex items-start gap-3 p-4 rounded-xl border border-[var(--craft-border)]',
                  'hover:bg-[var(--craft-bg-hover)] transition-all cursor-pointer',
                  task.completed && 'opacity-60'
                )}
                onClick={() => router.push(`/note/${task.noteId}`)}
              >
                <button
                  className="pt-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--craft-accent)]/40 rounded"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleToggleTask(task)
                  }}
                  disabled={togglingTasks.has(task.id)}
                  aria-label={task.completed ? `Mark "${task.text}" as incomplete` : `Mark "${task.text}" as complete`}
                >
                  {togglingTasks.has(task.id) ? (
                    <Loader2 className="h-5 w-5 text-[var(--craft-accent)] animate-spin" />
                  ) : task.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-[var(--craft-accent)]" />
                  ) : (
                    <Circle className="h-5 w-5 text-[var(--craft-text-muted)] hover:text-[var(--craft-accent)] transition-colors" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-sm text-[var(--craft-text-primary)]',
                    task.completed && 'line-through text-[var(--craft-text-muted)]'
                  )}>
                    {task.text}
                  </p>
                  <p className="text-xs text-[var(--craft-text-muted)] mt-1">
                    From: {task.noteTitle}
                  </p>
                </div>
                {task.dueDate && (
                  <div className="flex items-center gap-1 text-xs text-[var(--craft-text-muted)]">
                    <CalendarIcon className="h-3 w-3" />
                    {task.dueDate}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<CheckSquare className="h-10 w-10 text-[var(--craft-text-muted)]" />}
            title="No tasks yet"
            description="Create tasks in your notes using checkboxes: - [ ] Your task here"
            action={{ label: 'Go to Documents', onClick: () => router.push('/dashboard') }}
          />
        )}
      </div>
    </div>
  )
}

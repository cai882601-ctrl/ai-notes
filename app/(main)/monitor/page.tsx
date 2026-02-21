'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Radar, Search, CheckSquare, Square, Pause, Play, Trash2, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MonitorTaskCard } from '@/components/business/monitor/MonitorTaskCard'
import { MonitorTaskModal } from '@/components/business/monitor/MonitorTaskModal'
import { useMonitorStore } from '@/lib/store/monitor-store'
import { cn } from '@/lib/utils'

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'running', label: 'Running' },
  { key: 'paused', label: 'Paused' },
] as const

export default function MonitorPage() {
  const router = useRouter()
  const {
    tasks, isLoading, error,
    loadTasks, createTask, updateTask, deleteTask,
    filter, setFilter,
    selectMode, toggleSelectMode, selectedIds, toggleSelect, selectAll, clearSelection, batchAction,
  } = useMonitorStore()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  const filteredTasks = useMemo(() => {
    let result = tasks
    if (filter !== 'all') {
      result = result.filter((t) => t.status === filter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter((t) => t.keyword.toLowerCase().includes(q))
    }
    return result
  }, [tasks, filter, searchQuery])

  const stats = useMemo(() => ({
    total: tasks.length,
    running: tasks.filter((t) => t.status === 'running').length,
    paused: tasks.filter((t) => t.status === 'paused').length,
    totalItems: tasks.reduce((sum, t) => sum + t.item_count, 0),
  }), [tasks])

  const handleCreate = useCallback(async (data: { keyword: string; sources: string[]; schedule_type: string }) => {
    await createTask(data)
  }, [createTask])

  const handleToggleStatus = useCallback(async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'running' ? 'paused' : 'running'
    await updateTask(id, { status: newStatus })
  }, [updateTask])

  const handleDelete = useCallback(async (id: string) => {
    await deleteTask(id)
  }, [deleteTask])

  return (
    <div className="min-h-full p-6 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 rounded-xl bg-blue-50">
              <Radar className="h-6 w-6 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-[var(--craft-text-primary)]">
              Monitor Center
            </h1>
          </div>
          <p className="text-sm text-[var(--craft-text-secondary)] ml-[52px]">
            {stats.total} monitors &middot; {stats.totalItems} items collected
          </p>
        </div>
        <div className="flex items-center gap-2">
          {tasks.length > 0 && (
            <Button
              variant="outline"
              onClick={toggleSelectMode}
              className={cn('gap-2 rounded-xl', selectMode && 'bg-blue-50 border-blue-200 text-blue-700')}
            >
              <CheckSquare className="h-4 w-4" />
              {selectMode ? 'Cancel' : 'Select'}
            </Button>
          )}
          <Button
            onClick={() => setIsModalOpen(true)}
            className="gap-2 rounded-xl"
          >
            <Plus className="h-4 w-4" />
            New Monitor
          </Button>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search monitors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 rounded-xl"
          />
        </div>
        <div className="flex gap-1 bg-gray-100/80 rounded-xl p-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as 'all' | 'running' | 'paused')}
              className={cn(
                'px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                filter === tab.key
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              )}
            >
              {tab.label}
              {tab.key === 'running' && stats.running > 0 && (
                <span className="ml-1.5 text-xs text-emerald-600">{stats.running}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Task Grid */}
      {isLoading && tasks.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-gray-100 animate-pulse h-[180px]" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-500 mb-2">{error}</p>
          <Button variant="outline" onClick={loadTasks}>Retry</Button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="p-4 rounded-2xl bg-gray-50 mb-4">
            <Radar className="h-10 w-10 text-gray-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-1">
            {searchQuery ? 'No monitors found' : 'No monitors yet'}
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {searchQuery
              ? 'Try a different search term'
              : 'Create your first keyword monitor to start collecting information'
            }
          </p>
          {!searchQuery && (
            <Button onClick={() => setIsModalOpen(true)} className="gap-2 rounded-xl">
              <Plus className="h-4 w-4" />
              Create Monitor
            </Button>
          )}
        </motion.div>
      ) : (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.05 } },
          }}
        >
          <AnimatePresence mode="popLayout">
            {filteredTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative"
              >
                {selectMode && (
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleSelect(task.id) }}
                    aria-label={selectedIds.has(task.id) ? `Deselect ${task.keyword}` : `Select ${task.keyword}`}
                    className="absolute top-2 left-2 z-10 p-1 rounded-lg bg-white/80 backdrop-blur-sm shadow-sm border border-gray-200 hover:bg-white transition-colors"
                  >
                    {selectedIds.has(task.id) ? (
                      <CheckSquare className="h-4 w-4 text-blue-600" />
                    ) : (
                      <Square className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                )}
                <MonitorTaskCard
                  id={task.id}
                  keyword={task.keyword}
                  status={task.status}
                  scheduleType={task.schedule_type}
                  itemCount={task.item_count}
                  lastCollectedAt={task.last_collected_at}
                  updatedAt={task.updated_at}
                  onClick={() => selectMode ? toggleSelect(task.id) : router.push(`/monitor/${task.id}`)}
                  onDelete={() => handleDelete(task.id)}
                  onToggleStatus={() => handleToggleStatus(task.id, task.status)}
                  className={cn(selectMode && selectedIds.has(task.id) && 'ring-2 ring-blue-400 ring-offset-2')}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Batch Action Bar */}
      <AnimatePresence>
        {selectMode && selectedIds.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="flex items-center gap-3 rounded-2xl bg-white/90 backdrop-blur-xl border border-gray-200 shadow-lg px-5 py-3">
              <span className="text-sm font-medium text-gray-700">
                {selectedIds.size} selected
              </span>
              <div className="h-5 w-px bg-gray-200" />
              <button
                onClick={() => {
                  const allIds = filteredTasks.map((t) => t.id)
                  if (selectedIds.size === allIds.length) {
                    clearSelection()
                  } else {
                    selectAll(allIds)
                  }
                }}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                {selectedIds.size === filteredTasks.length ? 'Deselect All' : 'Select All'}
              </button>
              <div className="h-5 w-px bg-gray-200" />
              <Button
                variant="outline"
                size="sm"
                onClick={() => batchAction('pause')}
                className="gap-1.5 rounded-lg"
              >
                <Pause className="h-3.5 w-3.5" />
                Pause
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => batchAction('resume')}
                className="gap-1.5 rounded-lg"
              >
                <Play className="h-3.5 w-3.5" />
                Resume
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => batchAction('delete')}
                className="gap-1.5 rounded-lg text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
              <button
                onClick={toggleSelectMode}
                aria-label="Cancel selection"
                className="ml-1 p-1 rounded-full hover:bg-gray-100"
              >
                <X className="h-4 w-4 text-gray-400" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Modal */}
      <MonitorTaskModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSubmit={handleCreate}
      />
    </div>
  )
}

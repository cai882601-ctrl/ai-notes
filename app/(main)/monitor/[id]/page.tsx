'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Play,
  Pause,
  Sparkles,
  FileText,
  BarChart3,
  Clock,
  Newspaper,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { MonitorStatusBadge } from '@/components/business/monitor/MonitorStatusBadge'
import { MonitorReportView } from '@/components/business/monitor/MonitorReportView'
import { MonitorItemCard } from '@/components/business/monitor/MonitorItemCard'
import { MonitorTimeline } from '@/components/business/monitor/MonitorTimeline'
import { MonitorCollectProgress } from '@/components/business/monitor/MonitorCollectProgress'
import { useMonitorStore } from '@/lib/store/monitor-store'
import { getScheduleLabel } from '@/lib/monitor/scheduler'
import { cn } from '@/lib/utils'

type TabKey = 'report' | 'items' | 'timeline'

const TABS: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
  { key: 'report', label: 'Report', icon: <BarChart3 className="h-4 w-4" /> },
  { key: 'items', label: 'Items', icon: <Newspaper className="h-4 w-4" /> },
  { key: 'timeline', label: 'Timeline', icon: <Clock className="h-4 w-4" /> },
]

export default function MonitorDetailPage() {
  const params = useParams()
  const router = useRouter()
  const taskId = params.id as string

  const {
    currentTask, items, reports, isLoading,
    loadTask, loadItems, loadReports, updateTask,
    itemsPage, itemsTotal,
  } = useMonitorStore()

  const [activeTab, setActiveTab] = useState<TabKey>('report')
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [isConverting, setIsConverting] = useState<string | null>(null)

  useEffect(() => {
    loadTask(taskId)
    loadItems(taskId)
    loadReports(taskId)
  }, [taskId, loadTask, loadItems, loadReports])

  const handleCollectComplete = useCallback(async () => {
    await Promise.all([loadTask(taskId), loadItems(taskId)])
  }, [taskId, loadTask, loadItems])

  const handleSummarize = useCallback(async () => {
    setIsSummarizing(true)
    try {
      await fetch('/api/monitor/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task_id: taskId }),
      })
      await loadReports(taskId)
    } finally {
      setIsSummarizing(false)
    }
  }, [taskId, loadReports])

  const handleToggleStatus = useCallback(async () => {
    if (!currentTask) return
    const newStatus = currentTask.status === 'running' ? 'paused' : 'running'
    await updateTask(taskId, { status: newStatus })
  }, [currentTask, taskId, updateTask])

  const handleConvert = useCallback(async (reportId: string) => {
    setIsConverting(reportId)
    try {
      const res = await fetch(`/api/monitor/reports/${reportId}/convert`, {
        method: 'POST',
      })
      if (res.ok) {
        const data = await res.json()
        await loadReports(taskId)
        router.push(`/note/${data.note_id}`)
      }
    } finally {
      setIsConverting(null)
    }
  }, [taskId, loadReports, router])

  const handlePageChange = useCallback((page: number) => {
    loadItems(taskId, page)
  }, [taskId, loadItems])

  if (isLoading && !currentTask) {
    return (
      <div className="min-h-full p-6 md:p-8 max-w-5xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-gray-100 rounded" />
          <div className="h-4 w-32 bg-gray-100 rounded" />
          <div className="h-64 bg-gray-100 rounded-2xl" />
        </div>
      </div>
    )
  }

  if (!currentTask) {
    return (
      <div className="min-h-full p-6 md:p-8 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Monitor task not found</p>
          <Button variant="outline" onClick={() => router.push('/monitor')}>
            Back to Monitor
          </Button>
        </div>
      </div>
    )
  }

  const totalPages = Math.ceil(itemsTotal / 20)

  return (
    <div className="min-h-full p-6 md:p-8 max-w-5xl mx-auto">
      {/* Back + Header */}
      <div className="mb-6">
        <button
          onClick={() => router.push('/monitor')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Monitor
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-[var(--craft-text-primary)]">
                {currentTask.keyword}
              </h1>
              <MonitorStatusBadge status={currentTask.status} />
            </div>
            <p className="text-sm text-[var(--craft-text-secondary)]">
              {currentTask.item_count} items &middot; {getScheduleLabel(currentTask.schedule_type)}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <MonitorCollectProgress
              taskId={taskId}
              onComplete={handleCollectComplete}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleSummarize}
              disabled={isSummarizing}
              className="gap-1.5 rounded-lg"
            >
              <Sparkles className={cn('h-3.5 w-3.5', isSummarizing && 'animate-pulse')} />
              {isSummarizing ? 'Generating...' : 'Generate Report'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleStatus}
              className="gap-1.5 rounded-lg"
            >
              {currentTask.status === 'running' ? (
                <><Pause className="h-3.5 w-3.5" /> Pause</>
              ) : (
                <><Play className="h-3.5 w-3.5" /> Resume</>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100/80 rounded-xl p-1 mb-6 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
              activeTab === tab.key
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* Report Tab */}
        {activeTab === 'report' && (
          <div className="space-y-4">
            {reports.length > 0 ? (
              reports.map((report) => (
                <MonitorReportView
                  key={report.id}
                  report={report}
                  onConvert={() => handleConvert(report.id)}
                  isConverting={isConverting === report.id}
                />
              ))
            ) : (
              <div className="text-center py-16">
                <div className="p-4 rounded-2xl bg-gray-50 inline-block mb-4">
                  <FileText className="h-8 w-8 text-gray-300" />
                </div>
                <p className="text-gray-500 mb-3">No reports yet</p>
                <Button
                  variant="outline"
                  onClick={handleSummarize}
                  disabled={isSummarizing || currentTask.item_count === 0}
                  className="gap-1.5 rounded-lg"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Generate First Report
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Items Tab */}
        {activeTab === 'items' && (
          <div className="space-y-3">
            {items.length > 0 ? (
              <>
                {items.map((item) => (
                  <MonitorItemCard
                    key={item.id}
                    title={item.title}
                    url={item.url}
                    sourceName={item.source_name}
                    sourceType={item.source_type}
                    summary={item.summary}
                    imageUrl={item.image_url}
                    collectedAt={item.collected_at}
                  />
                ))}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(itemsPage - 1)}
                      disabled={itemsPage <= 1}
                    >
                      Previous
                    </Button>
                    <span className="text-sm text-gray-500">
                      Page {itemsPage} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(itemsPage + 1)}
                      disabled={itemsPage >= totalPages}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <div className="p-4 rounded-2xl bg-gray-50 inline-block mb-4">
                  <Newspaper className="h-8 w-8 text-gray-300" />
                </div>
                <p className="text-gray-500 mb-3">No items collected yet</p>
                <MonitorCollectProgress
                  taskId={taskId}
                  onComplete={handleCollectComplete}
                />
              </div>
            )}
          </div>
        )}

        {/* Timeline Tab */}
        {activeTab === 'timeline' && (
          <MonitorTimeline items={items} />
        )}
      </motion.div>
    </div>
  )
}

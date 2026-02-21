'use client'

import { useState, useCallback } from 'react'
import { RefreshCw, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

interface ProgressEvent {
  type: string
  sourceType?: string
  adapterName?: string
  newItems?: number
  duplicates?: number
  rawCount?: number
  totalNewItems?: number
  progress?: number
  error?: string
}

interface MonitorCollectProgressProps {
  taskId: string
  onComplete?: () => void
  className?: string
}

export function MonitorCollectProgress({ taskId, onComplete, className }: MonitorCollectProgressProps) {
  const [isCollecting, setIsCollecting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [events, setEvents] = useState<ProgressEvent[]>([])
  const [result, setResult] = useState<{ totalNewItems: number } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const startCollect = useCallback(async () => {
    setIsCollecting(true)
    setProgress(0)
    setEvents([])
    setResult(null)
    setError(null)

    try {
      const response = await fetch('/api/monitor/collect/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task_id: taskId }),
      })

      if (!response.ok || !response.body) {
        throw new Error('Failed to start collection')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        let eventType = ''
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            eventType = line.slice(7).trim()
          } else if (line.startsWith('data: ') && eventType) {
            try {
              const data = JSON.parse(line.slice(6))
              const event: ProgressEvent = { type: eventType, ...data }
              setEvents((prev) => [...prev, event])

              if (data.progress !== undefined) {
                setProgress(data.progress)
              }

              if (eventType === 'complete') {
                setResult({ totalNewItems: data.totalNewItems || 0 })
              }

              if (eventType === 'error') {
                setError(data.message || 'Unknown error')
              }
            } catch {
              // ignore parse errors
            }
            eventType = ''
          }
        }
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsCollecting(false)
      onComplete?.()
    }
  }, [taskId, onComplete])

  return (
    <div className={cn('space-y-3', className)}>
      {/* Trigger Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={startCollect}
        disabled={isCollecting}
        className="gap-1.5 rounded-lg"
      >
        <RefreshCw className={cn('h-3.5 w-3.5', isCollecting && 'animate-spin')} />
        {isCollecting ? 'Collecting...' : 'Collect Now'}
      </Button>

      {/* Progress Bar */}
      <AnimatePresence>
        {isCollecting && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-gray-100 bg-white p-4 space-y-3">
              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Collecting...</span>
                  <span>{Math.round(progress * 100)}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-blue-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {/* Live events */}
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {events.filter((e) => e.type !== 'start').map((event, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    {event.type === 'source_start' && (
                      <>
                        <Loader2 className="h-3 w-3 text-blue-500 animate-spin" />
                        <span className="text-gray-600">Fetching from {event.adapterName}...</span>
                      </>
                    )}
                    {event.type === 'source_fetched' && (
                      <>
                        <Loader2 className="h-3 w-3 text-amber-500 animate-spin" />
                        <span className="text-gray-600">Processing {event.rawCount} results from {event.sourceType}...</span>
                      </>
                    )}
                    {event.type === 'source_done' && (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                        <span className="text-gray-600">
                          {event.sourceType}: {event.newItems} new, {event.duplicates} duplicates
                        </span>
                      </>
                    )}
                    {event.type === 'source_error' && (
                      <>
                        <AlertCircle className="h-3 w-3 text-red-500" />
                        <span className="text-red-600">{event.sourceType}: {event.error}</span>
                      </>
                    )}
                    {event.type === 'source_skip' && (
                      <>
                        <AlertCircle className="h-3 w-3 text-gray-400" />
                        <span className="text-gray-400">{event.sourceType}: Skipped</span>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result toast */}
      <AnimatePresence>
        {result && !isCollecting && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-700"
          >
            <CheckCircle2 className="h-4 w-4" />
            Collected {result.totalNewItems} new items
          </motion.div>
        )}
        {error && !isCollecting && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"
          >
            <AlertCircle className="h-4 w-4" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

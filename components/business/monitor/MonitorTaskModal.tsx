'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SCHEDULE_OPTIONS } from '@/lib/monitor/scheduler'
import { cn } from '@/lib/utils'

interface MonitorTaskModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: { keyword: string; sources: string[]; schedule_type: string }) => Promise<void>
  initialData?: {
    keyword?: string
    sources?: string[]
    schedule_type?: string
  }
  mode?: 'create' | 'edit'
}

const SOURCE_OPTIONS = [
  { value: 'search_engine', label: 'Search Engine', available: true, hint: undefined },
  { value: 'rss', label: 'RSS Feed', available: true, hint: 'Configure feed URLs after creation' },
  { value: 'social', label: 'Social Media', available: true, hint: 'Requires API token' },
]

export function MonitorTaskModal({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  mode = 'create',
}: MonitorTaskModalProps) {
  const [keyword, setKeyword] = useState(initialData?.keyword || '')
  const [sources, setSources] = useState<string[]>(initialData?.sources || ['search_engine'])
  const [scheduleType, setScheduleType] = useState(initialData?.schedule_type || 'daily')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!keyword.trim()) return
    setIsSubmitting(true)
    try {
      await onSubmit({ keyword: keyword.trim(), sources, schedule_type: scheduleType })
      if (mode === 'create') {
        setKeyword('')
        setSources(['search_engine'])
        setScheduleType('daily')
      }
      onOpenChange(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'New Monitor' : 'Edit Monitor'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Keyword */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Keyword</label>
            <Input
              placeholder="e.g. AI Agent, Next.js 15..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              autoFocus
            />
          </div>

          {/* Data Sources */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Data Sources</label>
            <div className="flex flex-wrap gap-2">
              {SOURCE_OPTIONS.map((src) => (
                <button
                  key={src.value}
                  type="button"
                  disabled={!src.available}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-sm font-medium transition-colors border',
                    sources.includes(src.value)
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-gray-50 border-gray-200 text-gray-500',
                    !src.available && 'opacity-50 cursor-not-allowed'
                  )}
                  onClick={() => {
                    if (!src.available) return
                    setSources((prev) =>
                      prev.includes(src.value)
                        ? prev.filter((s) => s !== src.value)
                        : [...prev, src.value]
                    )
                  }}
                >
                  {src.label}
                  {src.hint && (
                    <span className="ml-1 text-[10px] text-gray-400">{src.hint}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Schedule */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Frequency</label>
            <div className="grid grid-cols-2 gap-2">
              {SCHEDULE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={cn(
                    'px-3 py-2 rounded-lg text-sm font-medium transition-colors border text-center',
                    scheduleType === opt.value
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  )}
                  onClick={() => setScheduleType(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!keyword.trim() || isSubmitting}
          >
            {isSubmitting ? 'Creating...' : mode === 'create' ? 'Create Monitor' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

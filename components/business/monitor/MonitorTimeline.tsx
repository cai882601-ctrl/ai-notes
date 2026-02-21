'use client'

import { cn } from '@/lib/utils'
import type { MonitorItem } from '@/lib/database.types'

interface MonitorTimelineProps {
  items: MonitorItem[]
  className?: string
}

function groupByDate(items: MonitorItem[]): Map<string, MonitorItem[]> {
  const groups = new Map<string, MonitorItem[]>()
  for (const item of items) {
    const date = item.collected_at
      ? new Date(item.collected_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : 'Unknown Date'

    const existing = groups.get(date) || []
    existing.push(item)
    groups.set(date, existing)
  }
  return groups
}

export function MonitorTimeline({ items, className }: MonitorTimelineProps) {
  const groups = groupByDate(items)

  if (items.length === 0) {
    return (
      <div className={cn('text-center py-12 text-gray-400', className)}>
        No items collected yet.
      </div>
    )
  }

  return (
    <div className={cn('space-y-6', className)}>
      {Array.from(groups.entries()).map(([date, groupItems]) => (
        <div key={date}>
          {/* Date header */}
          <div className="flex items-center gap-3 mb-3">
            <div className="h-2 w-2 rounded-full bg-blue-400" />
            <h4 className="text-sm font-semibold text-gray-600">{date}</h4>
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-400">{groupItems.length} items</span>
          </div>

          {/* Items */}
          <div className="ml-[3px] border-l-2 border-gray-100 pl-6 space-y-3">
            {groupItems.map((item) => {
              const time = item.collected_at
                ? new Date(item.collected_at).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : ''

              return (
                <div key={item.id} className="relative">
                  {/* Dot */}
                  <div className="absolute -left-[29px] top-2 h-2 w-2 rounded-full bg-gray-200" />

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block group"
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-[11px] text-gray-400 mt-0.5 shrink-0 w-12">{time}</span>
                      <div className="min-w-0">
                        <p className="text-sm text-gray-800 group-hover:text-blue-600 transition-colors line-clamp-1">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-400">{item.source_name || item.source_type}</p>
                      </div>
                    </div>
                  </a>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

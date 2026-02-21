'use client'

import { ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/lib/utils'

interface MonitorItemCardProps {
  title: string
  url: string
  sourceName: string | null
  sourceType: string
  summary: string | null
  imageUrl: string | null
  collectedAt: string | null
  className?: string
}

export function MonitorItemCard({
  title,
  url,
  sourceName,
  summary,
  imageUrl,
  collectedAt,
  className,
}: MonitorItemCardProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'group block rounded-xl border border-gray-100 bg-white p-4',
        'hover:border-blue-200 hover:shadow-md transition-all duration-200',
        className
      )}
    >
      <div className="flex gap-4">
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h4 className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
              {title}
            </h4>
            <ExternalLink className="h-3.5 w-3.5 text-gray-300 group-hover:text-blue-400 shrink-0 mt-0.5" />
          </div>

          {summary && (
            <p className="text-xs text-gray-500 line-clamp-2 mb-2">
              {summary}
            </p>
          )}

          <div className="flex items-center gap-2 text-xs text-gray-400">
            {sourceName && <span>{sourceName}</span>}
            {sourceName && collectedAt && <span>&middot;</span>}
            {collectedAt && <span>{formatRelativeTime(new Date(collectedAt))}</span>}
          </div>
        </div>

        {/* Thumbnail */}
        {imageUrl && (
          <div className="shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-gray-100">
            <img
              src={imageUrl}
              alt=""
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        )}
      </div>
    </a>
  )
}

'use client'

import { memo, useMemo } from 'react'
import { motion } from 'framer-motion'
import { MoreHorizontal, Trash2, Pause, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MonitorStatusBadge } from './MonitorStatusBadge'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/lib/utils'
import { getScheduleLabel } from '@/lib/monitor/scheduler'

interface MonitorTaskCardProps {
  id: string
  keyword: string
  status: string
  scheduleType: string
  itemCount: number
  lastCollectedAt: string | null
  updatedAt: string | null
  onClick?: () => void
  onDelete?: () => void
  onToggleStatus?: () => void
  className?: string
}

const cardBackgrounds = [
  'bg-sky-100',
  'bg-amber-50',
  'bg-rose-100',
  'bg-emerald-50',
  'bg-violet-100',
  'bg-yellow-50',
]

export const MonitorTaskCard = memo(function MonitorTaskCard({
  id,
  keyword,
  status,
  scheduleType,
  itemCount,
  lastCollectedAt,
  updatedAt,
  onClick,
  onDelete,
  onToggleStatus,
  className,
}: MonitorTaskCardProps) {
  const cardBg = useMemo(() => {
    const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return cardBackgrounds[hash % cardBackgrounds.length]
  }, [id])

  const lastTime = lastCollectedAt || updatedAt
  const springTransition = { type: 'spring' as const, stiffness: 400, damping: 15 }

  return (
    <motion.article
      role="article"
      aria-label={`Monitor: ${keyword}`}
      tabIndex={0}
      className={cn(
        'group relative rounded-2xl p-3 cursor-pointer',
        'transition-shadow duration-200',
        cardBg,
        className
      )}
      whileHover={{ y: -8, scale: 1.03, transition: { ...springTransition, stiffness: 500, damping: 12, mass: 0.8 } }}
      whileTap={{ y: -2, scale: 0.96 }}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
    >
      {/* Inner white document */}
      <motion.div
        className="relative bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] min-h-[140px] flex flex-col"
        initial={{ y: 0 }}
        whileHover={{ y: -3, transition: { ...springTransition, stiffness: 300, damping: 20 } }}
      >
        {/* Header: keyword + actions */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="text-base font-semibold text-gray-900 truncate flex-1">
            {keyword}
          </h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem onClick={onToggleStatus}>
                {status === 'running' ? (
                  <><Pause className="h-4 w-4 mr-2" /> Pause</>
                ) : (
                  <><Play className="h-4 w-4 mr-2" /> Resume</>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
                <Trash2 className="h-4 w-4 mr-2" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Status badge */}
        <div className="mb-3">
          <MonitorStatusBadge status={status} />
        </div>

        {/* Footer stats */}
        <div className="mt-auto flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-3">
            <span>{itemCount} items</span>
            <span>{getScheduleLabel(scheduleType)}</span>
          </div>
          {lastTime && (
            <span>{formatRelativeTime(new Date(lastTime))}</span>
          )}
        </div>
      </motion.div>
    </motion.article>
  )
})

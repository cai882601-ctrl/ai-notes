'use client'

import { List, CheckSquare, Paperclip, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export type SidebarTab = 'toc' | 'tasks' | 'attachments' | 'search'

interface SidebarToolbarProps {
  activeTab: SidebarTab
  onTabChange: (tab: SidebarTab) => void
  taskCount?: number
  attachmentCount?: number
  className?: string
}

interface ToolbarButton {
  tab: SidebarTab
  icon: React.ReactNode
  label: string
  count?: number
}

/**
 * SidebarToolbar - Craft.do style function button group
 *
 * Features:
 * - Four quick action buttons
 * - Active state indication
 * - Optional badge counts
 * - Tooltip hints
 */
export function SidebarToolbar({
  activeTab,
  onTabChange,
  taskCount,
  attachmentCount,
  className,
}: SidebarToolbarProps) {
  const buttons: ToolbarButton[] = [
    { tab: 'toc', icon: <List className="h-4 w-4" />, label: 'Table of Contents' },
    { tab: 'tasks', icon: <CheckSquare className="h-4 w-4" />, label: 'Tasks', count: taskCount },
    { tab: 'attachments', icon: <Paperclip className="h-4 w-4" />, label: 'Attachments', count: attachmentCount },
    { tab: 'search', icon: <Search className="h-4 w-4" />, label: 'Search' },
  ]

  return (
    <TooltipProvider delayDuration={300}>
      <div className={cn('flex items-center gap-1', className)}>
        {buttons.map((button) => (
          <Tooltip key={button.tab}>
            <TooltipTrigger asChild>
              <button
                onClick={() => onTabChange(button.tab)}
                className={cn(
                  'sidebar-toolbar-btn',
                  'relative flex items-center justify-center',
                  'w-9 h-9 rounded-lg',
                  'transition-all duration-150',
                  activeTab === button.tab
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
                aria-label={button.label}
              >
                {button.icon}
                {button.count !== undefined && button.count > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-medium bg-primary text-primary-foreground rounded-full px-1">
                    {button.count > 99 ? '99+' : button.count}
                  </span>
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {button.label}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}

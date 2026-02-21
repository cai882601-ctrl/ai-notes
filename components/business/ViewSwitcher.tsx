'use client'

import { cn } from '@/lib/utils'
import { FolderOpen, FileText, LayoutGrid, List } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export type ViewMode = 'document' | 'folder' | 'grid' | 'list'

interface ViewSwitcherProps {
  mode: ViewMode
  onModeChange: (mode: ViewMode) => void
  className?: string
  showFolderView?: boolean
}

interface SwitcherOption {
  mode: ViewMode
  icon: React.ReactNode
  label: string
}

/**
 * ViewSwitcher - Craft.do style bottom floating view mode switcher
 *
 * Features:
 * - Floating at bottom center of the page
 * - Frosted glass effect (backdrop-filter)
 * - Smooth selection transition
 * - Optional folder view toggle
 */
export function ViewSwitcher({
  mode,
  onModeChange,
  className,
  showFolderView = false,
}: ViewSwitcherProps) {
  const options: SwitcherOption[] = showFolderView
    ? [
        { mode: 'folder', icon: <FolderOpen className="h-4 w-4" />, label: 'Folder View' },
        { mode: 'document', icon: <FileText className="h-4 w-4" />, label: 'Document View' },
      ]
    : [
        { mode: 'document', icon: <FileText className="h-4 w-4" />, label: 'Document' },
        { mode: 'grid', icon: <LayoutGrid className="h-4 w-4" />, label: 'Grid View' },
        { mode: 'list', icon: <List className="h-4 w-4" />, label: 'List View' },
      ]

  return (
    <TooltipProvider delayDuration={300}>
      <div
        className={cn(
          'craft-view-switcher',
          'fixed bottom-6 left-1/2 -translate-x-1/2 z-50',
          'flex items-center gap-1 p-1',
          'hidden md:flex',
          className
        )}
      >
        {options.map((option) => (
          <Tooltip key={option.mode}>
            <TooltipTrigger asChild>
              <button
                onClick={() => onModeChange(option.mode)}
                className={cn(
                  'view-switcher-btn',
                  'flex items-center justify-center',
                  'w-9 h-9 rounded-xl',
                  'transition-all duration-200 ease-out',
                  mode === option.mode
                    ? 'view-switcher-btn-active'
                    : 'hover:bg-muted/80'
                )}
                aria-label={option.label}
              >
                {option.icon}
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              {option.label}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}

import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Tab } from './types'

interface StyleSidebarTabsProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
  onClose: () => void
}

const TAB_LABELS = ['Insert', 'Format', 'Style', 'Info'] as const

export function StyleSidebarTabs({ activeTab, onTabChange, onClose }: StyleSidebarTabsProps) {
  return (
    <div className="flex items-center px-4 pt-4 pb-3 border-b border-[var(--craft-border)]">
      <div className="flex items-center justify-between w-full">
        {TAB_LABELS.map((tabLabel) => {
          const tabKey = tabLabel.toLowerCase() as Tab
          const isActive = activeTab === tabKey
          return (
            <button
              key={tabKey}
              onClick={() => onTabChange(tabKey)}
              className={cn(
                'text-[13px] font-semibold transition-colors duration-200',
                isActive
                  ? 'text-craft-primary'
                  : 'text-craft-muted hover:text-craft-secondary'
              )}
            >
              {tabLabel}
            </button>
          )
        })}
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-craft-hover text-craft-muted hover:text-craft-secondary transition-colors ml-2"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

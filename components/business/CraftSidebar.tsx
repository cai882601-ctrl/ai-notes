'use client'

import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { TableOfContents } from './TableOfContents'
import { SidebarToolbar, type SidebarTab } from './SidebarToolbar'
import { DocumentTasks, getTaskCount } from './DocumentTasks'
import { DocumentAttachments, getAttachmentCount } from './DocumentAttachments'
import { DocumentSearch } from './DocumentSearch'
import { Button } from '@/components/ui/button'
import { FileText, PanelLeftClose, PanelLeft } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface CraftSidebarProps {
  isOpen: boolean
  onToggle: () => void
  noteTitle: string
  noteUpdatedAt?: string
  content: string
  className?: string
}

/**
 * CraftSidebar - Craft.do style left sidebar with frosted glass effect
 *
 * Features:
 * - Document info (title, last updated)
 * - Toolbar with quick actions (TOC, Tasks, Attachments, Search)
 * - Switchable content panels
 * - Frosted glass background (backdrop-filter)
 * - Collapsible with smooth animation
 * - Responsive: hidden on mobile by default
 */
export function CraftSidebar({
  isOpen,
  onToggle,
  noteTitle,
  noteUpdatedAt,
  content,
  className,
}: CraftSidebarProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('toc')

  const updatedAgo = noteUpdatedAt
    ? formatDistanceToNow(new Date(noteUpdatedAt), { addSuffix: true })
    : null

  // Calculate counts for badges
  const taskCount = useMemo(() => {
    if (typeof window === 'undefined') return 0
    return getTaskCount(content)
  }, [content])

  const attachmentCount = useMemo(() => {
    if (typeof window === 'undefined') return 0
    return getAttachmentCount(content)
  }, [content])

  return (
    <>
      {/* Toggle button - always visible */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        className={cn(
          'fixed z-50',
          'top-20 left-4',
          'hidden md:flex',
          'transition-all duration-300 ease-out', // Use standard transition
          isOpen && 'left-[304px]' // 288px + 16px padding
        )}
        title={isOpen ? 'Close sidebar' : 'Open sidebar'}
      >
        {isOpen ? (
          <PanelLeftClose className="h-4 w-4" />
        ) : (
          <PanelLeft className="h-4 w-4" />
        )}
      </Button>

      {/* Sidebar panel */}
      <aside
        className={cn(
          'craft-sidebar',
          'fixed top-16 left-0 bottom-0 z-40',
          'transition-all duration-300 ease-out',
          'overflow-hidden',
          'hidden md:block',
          isOpen ? 'w-72 opacity-100' : 'w-0 opacity-0', // w-72 is 288px (Spec 2.2)
          className
        )}
      >
        <div className="h-full overflow-y-auto p-4">
          {/* Document info */}
          <div className="mb-4 pb-4 border-b border-border/50">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm truncate" title={noteTitle}>
                  {noteTitle || 'Untitled'}
                </h3>
                {updatedAgo && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {updatedAgo}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Toolbar buttons */}
          <div className="mb-4 pb-4 border-b border-border/50">
            <SidebarToolbar
              activeTab={activeTab}
              onTabChange={setActiveTab}
              taskCount={taskCount}
              attachmentCount={attachmentCount}
            />
          </div>

          {/* Content panels */}
          <div className="min-h-0">
            {activeTab === 'toc' && (
              <TableOfContents content={content} />
            )}
            {activeTab === 'tasks' && (
              <DocumentTasks content={content} />
            )}
            {activeTab === 'attachments' && (
              <DocumentAttachments content={content} />
            )}
            {activeTab === 'search' && (
              <DocumentSearch content={content} />
            )}
          </div>
        </div>
      </aside>

      {/* Overlay for mobile - click to close */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={onToggle}
        />
      )}
    </>
  )
}

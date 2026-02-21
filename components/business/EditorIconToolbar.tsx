'use client'

import { useState, useRef, useEffect } from 'react'
import {
  Palette,
  Maximize2,
  Focus,
  Share2,
  Download,
  MoreHorizontal,
  Keyboard,
  PanelRightClose,
  PanelRight,
  Plus,
  FilePlus2,
  Type,
  Tag,
  Clock,
  Image,
  Table2,
  Code2,
  ListTodo,
  Quote,
  Minus,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link2,
  Highlighter,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import type { PageWidth, Tag as TagType } from '@/lib/database.types'

// Insert block types
const INSERT_BLOCKS = [
  { id: 'image', icon: Image, label: 'Image', shortcut: '/image' },
  { id: 'table', icon: Table2, label: 'Table', shortcut: '/table' },
  { id: 'code', icon: Code2, label: 'Code Block', shortcut: '/code' },
  { id: 'todo', icon: ListTodo, label: 'Todo List', shortcut: '/todo' },
  { id: 'quote', icon: Quote, label: 'Quote', shortcut: '/quote' },
  { id: 'divider', icon: Minus, label: 'Divider', shortcut: '/divider' },
]

// Text formatting options
const TEXT_FORMATS = [
  { id: 'bold', icon: Bold, label: 'Bold', shortcut: '⌘B' },
  { id: 'italic', icon: Italic, label: 'Italic', shortcut: '⌘I' },
  { id: 'underline', icon: Underline, label: 'Underline', shortcut: '⌘U' },
  { id: 'strike', icon: Strikethrough, label: 'Strikethrough', shortcut: '⌘⇧S' },
  { id: 'highlight', icon: Highlighter, label: 'Highlight', shortcut: '⌘⇧H' },
  { id: 'link', icon: Link2, label: 'Link', shortcut: '⌘K' },
]

const HEADING_FORMATS = [
  { id: 'h1', icon: Heading1, label: 'Heading 1', shortcut: '⌘⌥1' },
  { id: 'h2', icon: Heading2, label: 'Heading 2', shortcut: '⌘⌥2' },
  { id: 'h3', icon: Heading3, label: 'Heading 3', shortcut: '⌘⌥3' },
]

const LIST_FORMATS = [
  { id: 'bullet', icon: List, label: 'Bullet List', shortcut: '⌘⇧8' },
  { id: 'numbered', icon: ListOrdered, label: 'Numbered List', shortcut: '⌘⇧7' },
]

const ALIGN_FORMATS = [
  { id: 'left', icon: AlignLeft, label: 'Align Left' },
  { id: 'center', icon: AlignCenter, label: 'Align Center' },
  { id: 'right', icon: AlignRight, label: 'Align Right' },
]

interface EditorIconToolbarProps {
  isStylePanelOpen: boolean
  onToggleStylePanel: () => void
  pageWidth: PageWidth
  onTogglePageWidth: () => void
  onEnterFocusMode: () => void
  onShowKeyboardShortcuts: () => void
  onExport?: () => void
  onShare?: () => void
  onInsertBlock?: (blockType: string) => void
  onFormatText?: (format: string) => void
  onInsertTimestamp?: () => void
  onToggleTags?: () => void
  onCreateChild?: () => void
  tags?: TagType[]
  className?: string
}

export function EditorIconToolbar({
  isStylePanelOpen,
  onToggleStylePanel,
  pageWidth,
  onTogglePageWidth,
  onEnterFocusMode,
  onShowKeyboardShortcuts,
  onExport,
  onShare,
  onInsertBlock,
  onFormatText,
  onInsertTimestamp,
  onToggleTags,
  onCreateChild,
  tags = [],
  className,
}: EditorIconToolbarProps) {
  const [insertOpen, setInsertOpen] = useState(false)
  const [formatOpen, setFormatOpen] = useState(false)

  const handleInsertBlock = (blockType: string) => {
    onInsertBlock?.(blockType)
    setInsertOpen(false)
  }

  const handleFormatText = (format: string) => {
    onFormatText?.(format)
    // Don't close for format actions - user might want multiple
  }

  const handleInsertTimestamp = () => {
    onInsertTimestamp?.()
  }

  // Hide toolbar when style sidebar is open to prevent overlap
  if (isStylePanelOpen) return null

  return (
    <TooltipProvider delayDuration={300}>
      <div
        className={cn(
          'fixed right-4 top-1/2 -translate-y-1/2 z-40',
          'flex flex-col gap-1 p-1.5',
          'bg-[color:var(--craft-bg-card)]/90 backdrop-blur-sm rounded-xl',
          'shadow-[0_2px_8px_rgba(0,0,0,0.08),_0_0_0_1px_var(--craft-border)]',
          'transition-all duration-200',
          className
        )}
      >
        {/* Insert Block (+) */}
        <Popover open={insertOpen} onOpenChange={setInsertOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Add content"
                  className={cn(
                    'h-9 w-9 rounded-lg',
                    insertOpen
                      ? 'bg-[var(--craft-accent)]/10 text-[var(--craft-accent)]'
                      : 'text-craft-secondary hover:text-craft-primary hover:bg-craft-hover'
                  )}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent side="left" className="text-xs">
              Add Content
            </TooltipContent>
          </Tooltip>
          <PopoverContent side="left" align="start" className="w-60 p-2 bg-[color:var(--craft-bg-card)] border border-[var(--craft-border)]">
            <div className="space-y-1">
              <p className="text-xs font-medium text-craft-secondary px-2 py-1">Add</p>
              <button
                onClick={() => {
                  onCreateChild?.()
                  setInsertOpen(false)
                }}
                disabled={!onCreateChild}
                className={cn(
                  'w-full flex items-center gap-3 px-2 py-1.5 rounded-md text-sm transition-colors',
                  onCreateChild
                    ? 'hover:bg-craft-hover text-craft-primary'
                    : 'text-craft-muted cursor-not-allowed'
                )}
              >
                <FilePlus2 className="h-4 w-4 text-craft-secondary" />
                <span className="flex-1 text-left">New Subpage</span>
              </button>
              <div className="h-px bg-[var(--craft-border)] my-1" />
              {INSERT_BLOCKS.map((block) => (
                <button
                  key={block.id}
                  onClick={() => handleInsertBlock(block.id)}
                  className="w-full flex items-center gap-3 px-2 py-1.5 rounded-md hover:bg-craft-hover text-sm text-craft-primary transition-colors"
                >
                  <block.icon className="h-4 w-4 text-craft-secondary" />
                  <span className="flex-1 text-left">{block.label}</span>
                  <span className="text-xs text-craft-muted">{block.shortcut}</span>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* Text Formatting (Aa) */}
        <Popover open={formatOpen} onOpenChange={setFormatOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Text formatting"
                  className={cn(
                    'h-9 w-9 rounded-lg',
                    formatOpen
                      ? 'bg-[var(--craft-accent)]/10 text-[var(--craft-accent)]'
                      : 'text-craft-secondary hover:text-craft-primary hover:bg-craft-hover'
                  )}
                >
                  <Type className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent side="left" className="text-xs">
              Text Format
            </TooltipContent>
          </Tooltip>
          <PopoverContent side="left" align="start" className="w-64 p-2 bg-[color:var(--craft-bg-card)] border border-[var(--craft-border)]">
            <div className="space-y-3">
              {/* Basic formatting */}
              <div>
                <p className="text-xs font-medium text-craft-secondary px-2 py-1">Style</p>
                <div className="flex flex-wrap gap-1">
                  {TEXT_FORMATS.map((format) => (
                    <Tooltip key={format.id}>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() => handleFormatText(format.id)}
                          className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-craft-hover text-craft-primary transition-colors"
                        >
                          <format.icon className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">
                        {format.label} <span className="text-craft-muted">{format.shortcut}</span>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              </div>

              {/* Headings */}
              <div>
                <p className="text-xs font-medium text-craft-secondary px-2 py-1">Heading</p>
                <div className="flex flex-wrap gap-1">
                  {HEADING_FORMATS.map((format) => (
                    <Tooltip key={format.id}>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() => handleFormatText(format.id)}
                          className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-craft-hover text-craft-primary transition-colors"
                        >
                          <format.icon className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">
                        {format.label} <span className="text-craft-muted">{format.shortcut}</span>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              </div>

              {/* Lists */}
              <div>
                <p className="text-xs font-medium text-craft-secondary px-2 py-1">List</p>
                <div className="flex flex-wrap gap-1">
                  {LIST_FORMATS.map((format) => (
                    <Tooltip key={format.id}>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() => handleFormatText(format.id)}
                          className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-craft-hover text-craft-primary transition-colors"
                        >
                          <format.icon className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">
                        {format.label} <span className="text-craft-muted">{format.shortcut}</span>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              </div>

              {/* Alignment */}
              <div>
                <p className="text-xs font-medium text-craft-secondary px-2 py-1">Align</p>
                <div className="flex flex-wrap gap-1">
                  {ALIGN_FORMATS.map((format) => (
                    <Tooltip key={format.id}>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() => handleFormatText(format.id)}
                          className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-craft-hover text-craft-primary transition-colors"
                        >
                          <format.icon className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">
                        {format.label}
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Tags */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleTags}
              aria-label="Manage tags"
              className={cn(
                'h-9 w-9 rounded-lg relative',
                tags.length > 0
                  ? 'text-[var(--craft-accent)]'
                  : 'text-craft-secondary hover:text-craft-primary hover:bg-craft-hover'
              )}
            >
              <Tag className="h-4 w-4" />
              {tags.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-[var(--craft-accent)] text-white text-[10px] flex items-center justify-center font-medium">
                  {tags.length > 9 ? '9+' : tags.length}
                </span>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left" className="text-xs">
            Tags {tags.length > 0 && `(${tags.length})`}
          </TooltipContent>
        </Tooltip>

        {/* Timestamp/Clock */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleInsertTimestamp}
              aria-label="Insert timestamp"
              className="h-9 w-9 rounded-lg text-craft-secondary hover:text-craft-primary hover:bg-craft-hover"
            >
              <Clock className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left" className="text-xs">
            Insert Date/Time
          </TooltipContent>
        </Tooltip>

        <div className="h-px bg-[var(--craft-border)] my-1" />

        {/* Style Panel Toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleStylePanel}
              aria-label="Toggle document style panel"
              className={cn(
                'h-9 w-9 rounded-lg',
                isStylePanelOpen
                  ? 'bg-[var(--craft-accent)]/10 text-[var(--craft-accent)]'
                  : 'text-craft-secondary hover:text-craft-primary hover:bg-craft-hover'
              )}
            >
              <Palette className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left" className="text-xs">
            Document Style
          </TooltipContent>
        </Tooltip>

        {/* Page Width Toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={onTogglePageWidth}
              aria-label={pageWidth === 'wide' ? 'Switch to normal width' : 'Switch to wide page'}
              className={cn(
                'h-9 w-9 rounded-lg',
                pageWidth === 'wide'
                  ? 'bg-[var(--craft-accent)]/10 text-[var(--craft-accent)]'
                  : 'text-craft-secondary hover:text-craft-primary hover:bg-craft-hover'
              )}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left" className="text-xs">
            {pageWidth === 'wide' ? 'Normal Width' : 'Wide Page'}
          </TooltipContent>
        </Tooltip>

        {/* Focus Mode */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={onEnterFocusMode}
              aria-label="Enter focus mode"
              className="h-9 w-9 rounded-lg text-craft-secondary hover:text-craft-primary hover:bg-craft-hover"
            >
              <Focus className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left" className="text-xs">
            Focus Mode
          </TooltipContent>
        </Tooltip>

        <div className="h-px bg-[var(--craft-border)] my-1" />

        {/* Share */}
        {onShare && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onShare}
                aria-label="Share document"
                className="h-9 w-9 rounded-lg text-craft-secondary hover:text-craft-primary hover:bg-craft-hover"
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left" className="text-xs">
              Share
            </TooltipContent>
          </Tooltip>
        )}

        {/* Export */}
        {onExport && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onExport}
                aria-label="Export document"
                className="h-9 w-9 rounded-lg text-craft-secondary hover:text-craft-primary hover:bg-craft-hover"
              >
                <Download className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left" className="text-xs">
              Export
            </TooltipContent>
          </Tooltip>
        )}

        {/* Keyboard Shortcuts */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={onShowKeyboardShortcuts}
              aria-label="Show keyboard shortcuts"
              className="h-9 w-9 rounded-lg text-craft-secondary hover:text-craft-primary hover:bg-craft-hover"
            >
              <Keyboard className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left" className="text-xs">
            Keyboard Shortcuts
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
}

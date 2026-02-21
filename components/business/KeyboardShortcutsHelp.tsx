'use client'

import { Keyboard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { getModifierSymbol } from '@/hooks/useKeyboardShortcuts'

interface ShortcutItem {
  keys: string[]
  description: string
}

const GLOBAL_SHORTCUTS: ShortcutItem[] = [
  { keys: ['mod', 'N'], description: 'Create new note' },
  { keys: ['mod', 'Shift', 'F'], description: 'Focus search bar' },
  { keys: ['mod', '\\'], description: 'Toggle sidebar' },
]

const SHORTCUTS: ShortcutItem[] = [
  { keys: ['mod', 'S'], description: 'Save note' },
  { keys: ['mod', '['], description: 'Toggle left sidebar' },
  { keys: ['mod', ']'], description: 'Toggle style panel' },
  { keys: ['mod', 'F'], description: 'Search in document' },
  { keys: ['mod', 'E'], description: 'Toggle focus mode' },
  { keys: ['mod', '\\'], description: 'Toggle page width' },
  { keys: ['Esc'], description: 'Exit focus mode' },
]

const EDITOR_SHORTCUTS: ShortcutItem[] = [
  { keys: ['mod', 'B'], description: 'Bold' },
  { keys: ['mod', 'I'], description: 'Italic' },
  { keys: ['mod', 'U'], description: 'Underline' },
  { keys: ['mod', 'K'], description: 'Insert link' },
  { keys: ['mod', 'Z'], description: 'Undo' },
  { keys: ['mod', 'Shift', 'Z'], description: 'Redo' },
]

/**
 * Format key for display
 */
function formatKey(key: string): string {
  if (key === 'mod') return getModifierSymbol()
  if (key === 'Shift') return '⇧'
  if (key === 'Alt') return '⌥'
  if (key === 'Esc') return 'Esc'
  return key.toUpperCase()
}

/**
 * KeyboardShortcutsHelp - Display available keyboard shortcuts
 */
export function KeyboardShortcutsHelp() {
  return (
    <Dialog>
      <TooltipProvider delayDuration={300}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
              >
                <Keyboard className="h-4 w-4" />
              </Button>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            Keyboard shortcuts
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            Keyboard Shortcuts
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Global shortcuts */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">
              Global
            </h4>
            <div className="space-y-2">
              {GLOBAL_SHORTCUTS.map((shortcut, index) => (
                <ShortcutRow key={index} shortcut={shortcut} />
              ))}
            </div>
          </div>

          {/* Navigation shortcuts */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">
              Navigation
            </h4>
            <div className="space-y-2">
              {SHORTCUTS.map((shortcut, index) => (
                <ShortcutRow key={index} shortcut={shortcut} />
              ))}
            </div>
          </div>

          {/* Editor shortcuts */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">
              Editor
            </h4>
            <div className="space-y-2">
              {EDITOR_SHORTCUTS.map((shortcut, index) => (
                <ShortcutRow key={index} shortcut={shortcut} />
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ShortcutRow({ shortcut }: { shortcut: ShortcutItem }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-foreground">
        {shortcut.description}
      </span>
      <div className="flex items-center gap-1">
        {shortcut.keys.map((key, index) => (
          <span key={index} className="flex items-center gap-1">
            <kbd
              className={cn(
                'inline-flex h-6 min-w-[24px] items-center justify-center',
                'rounded border border-border bg-muted px-1.5',
                'text-xs font-medium text-muted-foreground'
              )}
            >
              {formatKey(key)}
            </kbd>
            {index < shortcut.keys.length - 1 && (
              <span className="text-muted-foreground text-xs">+</span>
            )}
          </span>
        ))}
      </div>
    </div>
  )
}

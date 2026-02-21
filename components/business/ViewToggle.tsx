'use client'

import { LayoutGrid, List, Grid3X3 } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ViewMode = 'grid' | 'list' | 'columns'

interface ViewToggleProps {
  mode: ViewMode
  onChange: (mode: ViewMode) => void
  className?: string
}

export function ViewToggle({ mode, onChange, className }: ViewToggleProps) {
  return (
    <div className={cn(
      "flex items-center gap-px bg-[var(--craft-border)] p-[1px] rounded-[8px]",
      className
    )}>
      <button
        onClick={() => onChange('grid')}
        aria-label="Grid view"
        aria-pressed={mode === 'grid'}
        className={cn(
          'w-8 h-8 flex items-center justify-center rounded-[7px] transition-all duration-200',
          mode === 'grid'
            ? 'bg-[color:var(--craft-bg-card)] text-craft-primary shadow-sm'
            : 'text-craft-muted hover:text-craft-secondary hover:bg-craft-hover'
        )}
      >
        <Grid3X3 className="h-4 w-4" />
      </button>
      <button
        onClick={() => onChange('columns')}
        aria-label="Columns view"
        aria-pressed={mode === 'columns'}
        className={cn(
          'w-8 h-8 flex items-center justify-center rounded-[7px] transition-all duration-200',
          mode === 'columns'
            ? 'bg-[color:var(--craft-bg-card)] text-craft-primary shadow-sm'
            : 'text-craft-muted hover:text-craft-secondary hover:bg-craft-hover'
        )}
      >
        <LayoutGrid className="h-4 w-4" />
      </button>
      <button
        onClick={() => onChange('list')}
        aria-label="List view"
        aria-pressed={mode === 'list'}
        className={cn(
          'w-8 h-8 flex items-center justify-center rounded-[7px] transition-all duration-200',
          mode === 'list'
            ? 'bg-[color:var(--craft-bg-card)] text-craft-primary shadow-sm'
            : 'text-craft-muted hover:text-craft-secondary hover:bg-craft-hover'
        )}
      >
        <List className="h-4 w-4" />
      </button>
    </div>
  )
}

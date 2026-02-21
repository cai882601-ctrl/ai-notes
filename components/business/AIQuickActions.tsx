'use client'

import {
  Sparkles,
  SpellCheck,
  Minimize2,
  Maximize2,
  Lightbulb,
  Pencil,
  FileText,
  Target,
  List,
  CheckSquare,
  MessageCircle,
  Theater,
  Briefcase,
  Smile,
  HeartHandshake,
  Languages,
  ListOrdered,
  Table,
  Flag,
  Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  ACTIONS_BY_CATEGORY,
  CATEGORY_LABELS,
  type QuickAction,
  type QuickActionCategory,
} from '@/lib/ai/quick-actions'

// Map icon string to Lucide component
const ICON_MAP = {
  sparkles: Sparkles,
  'spell-check': SpellCheck,
  minimize: Minimize2,
  maximize: Maximize2,
  lightbulb: Lightbulb,
  pencil: Pencil,
  'file-text': FileText,
  target: Target,
  list: List,
  'check-square': CheckSquare,
  'message-circle': MessageCircle,
  theater: Theater,
  briefcase: Briefcase,
  smile: Smile,
  'heart-handshake': HeartHandshake,
  languages: Languages,
  'list-ordered': ListOrdered,
  table: Table,
  flag: Flag,
} as const

type IconKey = keyof typeof ICON_MAP

interface AIQuickActionsProps {
  onActionClick: (action: QuickAction) => void
  isLoading: boolean
  activeActionId: string | null
  disabled?: boolean
}

export function AIQuickActions({
  onActionClick,
  isLoading,
  activeActionId,
  disabled,
}: AIQuickActionsProps) {
  const categories: QuickActionCategory[] = ['writing', 'analysis', 'transform', 'creative']

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-6">
      {categories.map((category) => (
        <div key={category}>
          <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            {CATEGORY_LABELS[category]}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {ACTIONS_BY_CATEGORY[category]?.map((action) => {
              const isActive = activeActionId === action.id
              const isDisabled = disabled || (isLoading && !isActive)
              const IconComponent = (action.icon in ICON_MAP)
                ? ICON_MAP[action.icon as IconKey]
                : Sparkles

              return (
                <button
                  key={action.id}
                  onClick={() => onActionClick(action)}
                  disabled={isDisabled}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2.5 rounded-lg border text-left transition-all duration-150',
                    'hover:bg-accent hover:border-accent-foreground/20',
                    'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-border',
                    isActive && isLoading
                      ? 'bg-primary/10 border-primary/50'
                      : 'bg-background border-border'
                  )}
                  title={action.description}
                >
                  <div
                    className={cn(
                      'shrink-0 w-7 h-7 rounded-md flex items-center justify-center',
                      isActive && isLoading
                        ? 'bg-primary/20 text-primary'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {isActive && isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <IconComponent className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{action.label}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {/* Helper text */}
      <div className="text-center text-xs text-muted-foreground pt-2 pb-4">
        Click an action to apply it to your current note
      </div>
    </div>
  )
}

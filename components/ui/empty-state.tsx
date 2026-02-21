import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
  compact?: boolean
  className?: string
}

export function EmptyState({ icon, title, description, action, compact, className }: EmptyStateProps) {
  if (compact) {
    return (
      <div className={cn('px-2 py-2 text-[12px] text-craft-muted italic pl-8', className)}>
        {title}
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col items-center justify-center py-20 text-center', className)}>
      {icon && (
        <div className="mb-4 rounded-full bg-[var(--craft-bg-secondary)] p-6">
          {icon}
        </div>
      )}
      <h2 className="mb-2 text-lg font-medium text-[var(--craft-text-primary)]">
        {title}
      </h2>
      {description && (
        <p className="mb-6 max-w-sm text-sm text-[var(--craft-text-secondary)]">
          {description}
        </p>
      )}
      {action && (
        <Button onClick={action.onClick} className="gap-2">
          {action.label}
        </Button>
      )}
    </div>
  )
}

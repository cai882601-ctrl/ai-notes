'use client'

import { cn } from '@/lib/utils'
import type { DividerStyle } from '@/lib/database.types'

interface StyledDividerProps {
  style?: DividerStyle
  className?: string
}

export function StyledDivider({ style = 'line', className }: StyledDividerProps) {
  const dividerClass = {
    line: 'divider-line',
    washi: 'divider-washi',
    doodle: 'divider-doodle',
  }[style]

  return (
    <hr
      className={cn('my-4 w-full', dividerClass, className)}
      role="separator"
    />
  )
}

export default StyledDivider

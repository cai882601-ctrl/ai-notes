'use client'

import { Maximize2, Minimize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { PageWidth } from '@/lib/database.types'

interface PageWidthToggleProps {
  width: PageWidth
  onChange: (width: PageWidth) => void
}

export function PageWidthToggle({ width, onChange }: PageWidthToggleProps) {
  const isWide = width === 'wide'

  const handleToggle = () => {
    onChange(isWide ? 'normal' : 'wide')
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleToggle}
            className="h-8 gap-2 px-3"
          >
            {isWide ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{isWide ? 'Normal' : 'Wide'}</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{isWide ? 'Switch to normal width' : 'Switch to wide page'}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

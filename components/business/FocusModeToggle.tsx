'use client'

import { Focus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface FocusModeToggleProps {
  onEnterFocus: () => void
}

export function FocusModeToggle({ onEnterFocus }: FocusModeToggleProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={onEnterFocus}
            className="h-8 gap-2 px-3"
          >
            <Focus className="h-4 w-4" />
            <span className="hidden sm:inline">Focus</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Enter focus mode (Esc to exit)</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

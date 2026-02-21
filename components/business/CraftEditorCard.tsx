'use client'

import { cn } from '@/lib/utils'
import type { CSSProperties, ReactNode } from 'react'

interface CraftEditorCardProps {
  children: ReactNode
  className?: string
  wide?: boolean
  documentColor?: string
  textColor?: string
  /** Use larger border radius (Craft.do style when sidebar is floating) */
  largeRadius?: boolean
}

/**
 * CraftEditorCard - Craft.do style card container for the editor
 *
 * Features:
 * - Clean white background with subtle shadow
 * - Generous padding for comfortable editing
 * - Fills available space (parent controls max-width)
 * - Smooth transitions
 * - Customizable document and text colors
 */
export function CraftEditorCard({
  children,
  className,
  wide = false,
  documentColor,
  textColor,
  largeRadius = false,
}: CraftEditorCardProps) {
  const customStyles: CSSProperties = {}
  if (documentColor) {
    customStyles.backgroundColor = documentColor
  }
  if (textColor) {
    customStyles.color = textColor
  }

  return (
    <div
      className={cn(
        // Base styles - semi-transparent for backdrop visibility, like real paper
        'bg-[color:var(--craft-bg-card)]/98 backdrop-blur-sm text-[var(--craft-text-primary)]',
        // Border radius - Craft.do notebook style: generous rounded corners
        largeRadius ? 'rounded-[28px]' : 'rounded-[20px]',
        // Shadow - layered for depth (ambient + direct), creates "floating paper" effect
        'shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_2px_4px_rgba(0,0,0,0.02),0_8px_16px_rgba(0,0,0,0.04),0_16px_32px_rgba(0,0,0,0.04)]',
        // Subtle border for crisp edge definition
        'border border-[var(--craft-border)]/50',
        // Padding - generous for comfortable editing
        'px-12 py-10',
        // Sizing - width fills container, height auto-adapts to content
        'w-full',
        // Flex layout for internal scrolling support
        'flex flex-col',
        // Smooth transition for radius change (explicit properties)
        'transition-[border-radius,box-shadow] duration-300 ease-out',
        className
      )}
      style={customStyles}
    >
      {children}
    </div>
  )
}

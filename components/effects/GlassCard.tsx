'use client'

import { forwardRef } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'

interface GlassCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode
  variant?: 'default' | 'subtle' | 'strong' | 'colorful'
  hoverEffect?: boolean
  glowColor?: string
  className?: string
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  (
    {
      children,
      variant = 'default',
      hoverEffect = true,
      glowColor,
      className,
      ...props
    },
    ref
  ) => {
    const variants = {
      default: 'bg-white/60 dark:bg-white/5 border-white/20 dark:border-white/10',
      subtle: 'bg-white/40 dark:bg-white/[0.02] border-white/10 dark:border-white/5',
      strong: 'bg-white/80 dark:bg-white/10 border-white/30 dark:border-white/20',
      colorful: 'bg-gradient-to-br from-white/60 to-white/40 dark:from-white/10 dark:to-white/5 border-white/30 dark:border-white/10',
    }

    return (
      <motion.div
        ref={ref}
        className={cn(
          // Base glass styles
          'relative rounded-2xl border backdrop-blur-xl',
          'shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]',
          // Variant styles
          variants[variant],
          // Hover styles
          hoverEffect && 'transition-all duration-300 hover:shadow-[0_16px_48px_rgba(0,0,0,0.12)] dark:hover:shadow-[0_16px_48px_rgba(0,0,0,0.4)]',
          className
        )}
        whileHover={hoverEffect ? { y: -4, scale: 1.01 } : undefined}
        transition={{ duration: 0.2 }}
        style={glowColor ? {
          boxShadow: `0 8px 32px ${glowColor}20, inset 0 0 0 1px ${glowColor}10`
        } : undefined}
        {...props}
      >
        {/* Inner glow effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent dark:from-white/5 pointer-events-none" />

        {/* Content */}
        <div className="relative z-10">
          {children}
        </div>
      </motion.div>
    )
  }
)

GlassCard.displayName = 'GlassCard'

// Preset colored variants for quick use
export const colorPresets = {
  blue: '#3B82F6',
  purple: '#8B5CF6',
  orange: '#F97316',
  pink: '#EC4899',
  cyan: '#06B6D4',
  green: '#22C55E',
}

export default GlassCard

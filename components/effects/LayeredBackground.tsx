'use client'

import { cn } from '@/lib/utils'

interface LayeredBackgroundProps {
  variant?: 'hero' | 'section' | 'dashboard' | 'warm' | 'cool'
  withTexture?: boolean
  withGrid?: boolean
  className?: string
  children?: React.ReactNode
}

export function LayeredBackground({
  variant = 'hero',
  withTexture = true,
  withGrid = false,
  className,
  children,
}: LayeredBackgroundProps) {
  const gradients = {
    hero: {
      light: 'from-[#FEF7ED] via-[#EFF6FF] to-[#F0FDF4]',
      dark: 'from-[#0a0a0a] via-[#0f1419] to-[#0a0f0a]',
    },
    section: {
      light: 'from-white via-[#FAFAFA] to-[#F5F5F5]',
      dark: 'from-[#0a0a0a] via-[#111111] to-[#0a0a0a]',
    },
    dashboard: {
      light: 'from-[#FAFAFA] via-white to-[#F5F5F5]',
      dark: 'from-[#0a0a0a] via-[#0f0f0f] to-[#0a0a0a]',
    },
    warm: {
      light: 'from-[#FEF7ED] via-[#FFF7ED] to-[#FFFBEB]',
      dark: 'from-[#0a0908] via-[#0f0d0a] to-[#0a0a08]',
    },
    cool: {
      light: 'from-[#EFF6FF] via-[#F0F9FF] to-[#F5F3FF]',
      dark: 'from-[#080a0f] via-[#0a0f14] to-[#0a080f]',
    },
  }

  return (
    <div className={cn('relative overflow-hidden', className)}>
      {/* Layer 1: Base gradient */}
      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-br',
          gradients[variant].light,
          `dark:${gradients[variant].dark}`
        )}
      />

      {/* Layer 2: Colored gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Blue orb - top right */}
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/20 dark:bg-blue-500/10 rounded-full blur-[100px]" />
        {/* Purple orb - bottom left */}
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/20 dark:bg-purple-500/10 rounded-full blur-[100px]" />
        {/* Green orb - center */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-500/10 dark:bg-green-500/5 rounded-full blur-[120px]" />
        {/* Orange accent - top left */}
        <div className="absolute top-20 left-20 w-64 h-64 bg-orange-500/15 dark:bg-orange-500/5 rounded-full blur-[80px]" />
        {/* Pink accent - bottom right */}
        <div className="absolute bottom-20 right-20 w-64 h-64 bg-pink-500/15 dark:bg-pink-500/5 rounded-full blur-[80px]" />
      </div>

      {/* Layer 3: Grid pattern (optional) */}
      {withGrid && (
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />
      )}

      {/* Layer 4: Noise texture overlay (optional) */}
      {withTexture && (
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.02] dark:opacity-[0.03] mix-blend-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
      )}

      {/* Layer 5: Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.02)_100%)] dark:bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.3)_100%)]" />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  )
}

export default LayeredBackground

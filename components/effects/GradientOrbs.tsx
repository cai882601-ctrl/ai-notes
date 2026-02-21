'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface OrbConfig {
  color: string
  size: number
  position: { x: string; y: string }
  blur: number
  delay?: number
  duration?: number
}

interface GradientOrbsProps {
  variant?: 'default' | 'colorful' | 'subtle' | 'vibrant'
  animated?: boolean
  className?: string
}

const orbConfigs: Record<string, OrbConfig[]> = {
  default: [
    { color: 'rgba(34, 197, 94, 0.3)', size: 400, position: { x: '50%', y: '30%' }, blur: 100, duration: 8 },
    { color: 'rgba(59, 130, 246, 0.25)', size: 300, position: { x: '20%', y: '60%' }, blur: 80, delay: 2, duration: 10 },
    { color: 'rgba(139, 92, 246, 0.2)', size: 350, position: { x: '80%', y: '70%' }, blur: 90, delay: 4, duration: 12 },
  ],
  colorful: [
    { color: 'rgba(59, 130, 246, 0.35)', size: 350, position: { x: '15%', y: '20%' }, blur: 100, duration: 10 },
    { color: 'rgba(139, 92, 246, 0.35)', size: 400, position: { x: '85%', y: '25%' }, blur: 110, delay: 1, duration: 12 },
    { color: 'rgba(249, 115, 22, 0.3)', size: 300, position: { x: '75%', y: '75%' }, blur: 90, delay: 2, duration: 8 },
    { color: 'rgba(236, 72, 153, 0.3)', size: 280, position: { x: '25%', y: '80%' }, blur: 85, delay: 3, duration: 11 },
    { color: 'rgba(34, 197, 94, 0.3)', size: 320, position: { x: '50%', y: '50%' }, blur: 95, delay: 4, duration: 9 },
    { color: 'rgba(6, 182, 212, 0.25)', size: 250, position: { x: '10%', y: '50%' }, blur: 75, delay: 5, duration: 13 },
  ],
  subtle: [
    { color: 'rgba(34, 197, 94, 0.15)', size: 500, position: { x: '50%', y: '40%' }, blur: 150, duration: 15 },
    { color: 'rgba(59, 130, 246, 0.1)', size: 400, position: { x: '20%', y: '70%' }, blur: 120, delay: 3, duration: 18 },
  ],
  vibrant: [
    { color: 'rgba(59, 130, 246, 0.5)', size: 300, position: { x: '10%', y: '15%' }, blur: 80, duration: 7 },
    { color: 'rgba(139, 92, 246, 0.5)', size: 350, position: { x: '90%', y: '20%' }, blur: 90, delay: 0.5, duration: 8 },
    { color: 'rgba(249, 115, 22, 0.45)', size: 280, position: { x: '85%', y: '85%' }, blur: 75, delay: 1, duration: 9 },
    { color: 'rgba(236, 72, 153, 0.45)', size: 320, position: { x: '15%', y: '80%' }, blur: 85, delay: 1.5, duration: 10 },
    { color: 'rgba(34, 197, 94, 0.4)', size: 400, position: { x: '50%', y: '50%' }, blur: 100, delay: 2, duration: 11 },
    { color: 'rgba(6, 182, 212, 0.4)', size: 260, position: { x: '40%', y: '20%' }, blur: 70, delay: 2.5, duration: 8 },
    { color: 'rgba(245, 158, 11, 0.35)', size: 240, position: { x: '70%', y: '60%' }, blur: 65, delay: 3, duration: 9 },
  ],
}

function Orb({ config, animated }: { config: OrbConfig; animated: boolean }) {
  const { color, size, position, blur, delay = 0, duration = 10 } = config

  if (animated) {
    return (
      <motion.div
        className="absolute rounded-full"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          filter: `blur(${blur}px)`,
          left: position.x,
          top: position.y,
          transform: 'translate(-50%, -50%)',
        }}
        animate={{
          x: [0, 30, -20, 10, 0],
          y: [0, -20, 30, -10, 0],
          scale: [1, 1.1, 0.95, 1.05, 1],
        }}
        transition={{
          duration,
          delay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    )
  }

  return (
    <div
      className="absolute rounded-full"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        filter: `blur(${blur}px)`,
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -50%)',
      }}
    />
  )
}

export function GradientOrbs({
  variant = 'default',
  animated = true,
  className,
}: GradientOrbsProps) {
  const orbs = orbConfigs[variant]

  return (
    <div className={cn('absolute inset-0 overflow-hidden pointer-events-none', className)}>
      {orbs.map((config, index) => (
        <Orb key={index} config={config} animated={animated} />
      ))}
    </div>
  )
}

// Individual orb for custom placement
export function SingleOrb({
  color = 'rgba(34, 197, 94, 0.3)',
  size = 300,
  blur = 80,
  animated = true,
  className,
}: {
  color?: string
  size?: number
  blur?: number
  animated?: boolean
  className?: string
}) {
  if (animated) {
    return (
      <motion.div
        className={cn('absolute rounded-full', className)}
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          filter: `blur(${blur}px)`,
        }}
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.8, 1, 0.8],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    )
  }

  return (
    <div
      className={cn('absolute rounded-full', className)}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        filter: `blur(${blur}px)`,
      }}
    />
  )
}

export default GradientOrbs

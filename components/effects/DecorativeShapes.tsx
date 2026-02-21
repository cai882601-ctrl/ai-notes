'use client'

import { motion, type Variants } from 'framer-motion'
import { cn } from '@/lib/utils'

interface DecorativeShapesProps {
  variant?: 'hero' | 'section' | 'minimal'
  className?: string
}

// Floating animation variants
const floatAnimation: Variants = {
  initial: { y: 0 },
  animate: {
    y: [-10, 10, -10],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: 'easeInOut' as const,
    },
  },
}

const rotateAnimation: Variants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 20,
      repeat: Infinity,
      ease: 'linear' as const,
    },
  },
}

const pulseAnimation: Variants = {
  animate: {
    scale: [1, 1.1, 1],
    opacity: [0.5, 0.8, 0.5],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: 'easeInOut' as const,
    },
  },
}

// Circle component
function Circle({ className, color, size = 100, blur = 0 }: { className?: string; color: string; size?: number; blur?: number }) {
  return (
    <div
      className={cn('absolute rounded-full', className)}
      style={{
        width: size,
        height: size,
        background: color,
        filter: blur ? `blur(${blur}px)` : undefined,
      }}
    />
  )
}

// Ring component
function Ring({ className, color, size = 100, strokeWidth = 2 }: { className?: string; color: string; size?: number; strokeWidth?: number }) {
  return (
    <svg
      className={cn('absolute', className)}
      width={size}
      height={size}
      viewBox="0 0 100 100"
    >
      <circle
        cx="50"
        cy="50"
        r="45"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
      />
    </svg>
  )
}

// Dots grid component
function DotsGrid({ className, color, cols = 5, rows = 5, gap = 20, dotSize = 4 }: { className?: string; color: string; cols?: number; rows?: number; gap?: number; dotSize?: number }) {
  const dots = []
  for (let i = 0; i < cols * rows; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    dots.push(
      <circle
        key={i}
        cx={col * gap + dotSize / 2}
        cy={row * gap + dotSize / 2}
        r={dotSize / 2}
        fill={color}
      />
    )
  }

  return (
    <svg
      className={cn('absolute', className)}
      width={cols * gap}
      height={rows * gap}
    >
      {dots}
    </svg>
  )
}

// Wave component
function Wave({ className, color }: { className?: string; color: string }) {
  return (
    <svg
      className={cn('absolute', className)}
      width="200"
      height="60"
      viewBox="0 0 200 60"
      fill="none"
    >
      <path
        d="M0 30C20 30 20 10 40 10C60 10 60 50 80 50C100 50 100 10 120 10C140 10 140 50 160 50C180 50 180 30 200 30"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

// Cross/Plus component
function Cross({ className, color, size = 40 }: { className?: string; color: string; size?: number }) {
  return (
    <svg
      className={cn('absolute', className)}
      width={size}
      height={size}
      viewBox="0 0 40 40"
    >
      <path
        d="M20 5V35M5 20H35"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

// Triangle component
function Triangle({ className, color, size = 60 }: { className?: string; color: string; size?: number }) {
  return (
    <svg
      className={cn('absolute', className)}
      width={size}
      height={size}
      viewBox="0 0 60 60"
    >
      <polygon
        points="30,5 55,55 5,55"
        fill="none"
        stroke={color}
        strokeWidth="2"
      />
    </svg>
  )
}

export function DecorativeShapes({ variant = 'hero', className }: DecorativeShapesProps) {
  if (variant === 'minimal') {
    return (
      <div className={cn('absolute inset-0 overflow-hidden pointer-events-none', className)}>
        <motion.div variants={floatAnimation} initial="initial" animate="animate" className="absolute top-20 right-[15%]">
          <Circle color="rgba(59, 130, 246, 0.15)" size={80} blur={20} />
        </motion.div>
        <motion.div variants={floatAnimation} initial="initial" animate="animate" className="absolute bottom-32 left-[10%]">
          <Circle color="rgba(139, 92, 246, 0.15)" size={60} blur={15} />
        </motion.div>
      </div>
    )
  }

  if (variant === 'section') {
    return (
      <div className={cn('absolute inset-0 overflow-hidden pointer-events-none', className)}>
        {/* Top decorations */}
        <motion.div variants={floatAnimation} initial="initial" animate="animate" className="absolute -top-10 right-[20%]">
          <Ring color="rgba(59, 130, 246, 0.2)" size={120} strokeWidth={1.5} />
        </motion.div>
        <motion.div variants={pulseAnimation} animate="animate" className="absolute top-20 left-[5%]">
          <DotsGrid color="rgba(139, 92, 246, 0.3)" cols={4} rows={4} gap={15} dotSize={3} />
        </motion.div>

        {/* Bottom decorations */}
        <motion.div variants={floatAnimation} initial="initial" animate="animate" className="absolute bottom-10 right-[10%]">
          <Wave color="rgba(236, 72, 153, 0.2)" />
        </motion.div>
        <motion.div variants={rotateAnimation} animate="animate" className="absolute bottom-20 left-[15%]">
          <Cross color="rgba(34, 197, 94, 0.25)" size={30} />
        </motion.div>
      </div>
    )
  }

  // Hero variant - more elaborate
  return (
    <div className={cn('absolute inset-0 overflow-hidden pointer-events-none', className)}>
      {/* Large rings */}
      <motion.div variants={rotateAnimation} animate="animate" className="absolute -top-40 -right-40">
        <Ring color="rgba(59, 130, 246, 0.1)" size={400} strokeWidth={1} />
      </motion.div>
      <motion.div variants={rotateAnimation} animate="animate" className="absolute -bottom-60 -left-60">
        <Ring color="rgba(139, 92, 246, 0.1)" size={500} strokeWidth={1} />
      </motion.div>

      {/* Floating shapes - top area */}
      <motion.div variants={floatAnimation} initial="initial" animate="animate" className="absolute top-[10%] right-[15%]">
        <Circle color="rgba(59, 130, 246, 0.25)" size={100} blur={30} />
      </motion.div>
      <motion.div variants={floatAnimation} initial="initial" animate="animate" className="absolute top-[15%] left-[10%]">
        <Triangle color="rgba(249, 115, 22, 0.3)" size={50} />
      </motion.div>
      <motion.div variants={pulseAnimation} animate="animate" className="absolute top-[25%] right-[25%]">
        <DotsGrid color="rgba(139, 92, 246, 0.25)" cols={5} rows={5} gap={12} dotSize={3} />
      </motion.div>

      {/* Middle area */}
      <motion.div variants={floatAnimation} initial="initial" animate="animate" className="absolute top-[40%] left-[5%]">
        <Cross color="rgba(34, 197, 94, 0.3)" size={40} />
      </motion.div>
      <motion.div variants={rotateAnimation} animate="animate" className="absolute top-[45%] right-[8%]">
        <Ring color="rgba(236, 72, 153, 0.15)" size={80} strokeWidth={1.5} />
      </motion.div>

      {/* Bottom area */}
      <motion.div variants={floatAnimation} initial="initial" animate="animate" className="absolute bottom-[20%] left-[20%]">
        <Circle color="rgba(139, 92, 246, 0.2)" size={120} blur={40} />
      </motion.div>
      <motion.div variants={floatAnimation} initial="initial" animate="animate" className="absolute bottom-[15%] right-[20%]">
        <Wave color="rgba(6, 182, 212, 0.25)" />
      </motion.div>
      <motion.div variants={pulseAnimation} animate="animate" className="absolute bottom-[10%] left-[8%]">
        <Triangle color="rgba(236, 72, 153, 0.2)" size={35} />
      </motion.div>

      {/* Scattered small dots */}
      <Circle className="top-[30%] right-[35%]" color="rgba(59, 130, 246, 0.4)" size={6} />
      <Circle className="top-[50%] left-[25%]" color="rgba(139, 92, 246, 0.4)" size={8} />
      <Circle className="bottom-[35%] right-[30%]" color="rgba(249, 115, 22, 0.4)" size={5} />
      <Circle className="top-[60%] right-[45%]" color="rgba(34, 197, 94, 0.4)" size={7} />
      <Circle className="bottom-[45%] left-[40%]" color="rgba(236, 72, 153, 0.4)" size={6} />
    </div>
  )
}

export default DecorativeShapes

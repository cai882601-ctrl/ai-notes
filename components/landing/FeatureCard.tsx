'use client'

import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { type LucideIcon } from 'lucide-react'

interface FeatureCardProps {
  icon: LucideIcon
  title: string
  description: string
  index?: number
}

export function FeatureCard({ icon: Icon, title, description, index = 0 }: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: 'easeOut' }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="group relative rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm p-6 transition-colors hover:border-primary/30 hover:bg-card/80"
    >
      {/* Glow effect on hover */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      <div className="absolute -inset-px rounded-xl bg-gradient-to-br from-primary/20 to-cyan-500/10 opacity-0 group-hover:opacity-100 blur-sm transition-opacity pointer-events-none" />

      <div className="relative">
        {/* Icon */}
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
          <Icon className="h-6 w-6" />
        </div>

        {/* Title */}
        <h3 className="mb-2 text-xl font-semibold">{title}</h3>

        {/* Description */}
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </motion.div>
  )
}

interface FeatureGridProps {
  children: ReactNode
  className?: string
}

export function FeatureGrid({ children, className = '' }: FeatureGridProps) {
  return (
    <div className={`grid gap-6 md:gap-8 md:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {children}
    </div>
  )
}

export default FeatureCard

'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Users, FileText, Zap, Clock, Star, Shield } from 'lucide-react'

interface StatItem {
  value: string
  label: string
  icon: React.ReactNode
}

interface StatItemWithColor extends StatItem {
  color: string
}

const stats: StatItemWithColor[] = [
  { value: '10,000+', label: 'Active Users', icon: <Users className="w-5 h-5" />, color: '#3B82F6' },
  { value: '1M+', label: 'Notes Created', icon: <FileText className="w-5 h-5" />, color: '#8B5CF6' },
  { value: '99.9%', label: 'Uptime', icon: <Shield className="w-5 h-5" />, color: '#22C55E' },
  { value: '< 100ms', label: 'AI Response', icon: <Zap className="w-5 h-5" />, color: '#F97316' },
  { value: '4.9/5', label: 'User Rating', icon: <Star className="w-5 h-5" />, color: '#EC4899' },
  { value: '24/7', label: 'Support', icon: <Clock className="w-5 h-5" />, color: '#06B6D4' },
]

function StatCard({ stat }: { stat: StatItemWithColor }) {
  return (
    <div className="flex items-center gap-4 px-8 py-4 group cursor-default">
      <div
        className="transition-all duration-300 opacity-60 group-hover:opacity-100"
        style={{ color: stat.color }}
      >
        {stat.icon}
      </div>
      <div className="flex items-baseline gap-2">
        <span
          className="text-2xl md:text-3xl font-bold transition-colors duration-300"
          style={{ color: stat.color }}
        >
          {stat.value}
        </span>
        <span className="text-sm text-muted-foreground whitespace-nowrap">
          {stat.label}
        </span>
      </div>
    </div>
  )
}

export function StatsMarquee() {
  const marqueeRef = useRef<HTMLDivElement>(null)

  // Duplicate content for seamless loop
  const duplicatedStats = [...stats, ...stats, ...stats]

  return (
    <section className="py-8 md:py-12 border-y border-border/30 bg-gradient-to-r from-blue-500/5 via-background to-purple-500/5 overflow-hidden">
      {/* Gradient masks for fade effect */}
      <div className="relative">
        {/* Left fade */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
        {/* Right fade */}
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

        {/* Marquee container */}
        <div className="flex overflow-hidden">
          <motion.div
            ref={marqueeRef}
            className="flex"
            animate={{
              x: [0, -100 * stats.length * 3],
            }}
            transition={{
              x: {
                duration: 30,
                repeat: Infinity,
                ease: 'linear',
              },
            }}
          >
            {duplicatedStats.map((stat, index) => (
              <StatCard key={`${stat.label}-${index}`} stat={stat} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default StatsMarquee

'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/lib/store/auth-store'

// Feature icon component with line-style icons
function FeatureIcon({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-8 h-8 flex items-center justify-center text-foreground/80">
        <Image
          src={`/assets/landing/icons/${icon}-icon.svg`}
          alt={label}
          width={28}
          height={28}
          className="dark:invert opacity-70"
        />
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

// Product mockup card component
function MockupCard({
  title,
  color,
}: {
  title: string
  color: string
}) {
  return (
    <div className={`rounded-lg p-3 ${color} shadow-sm`}>
      <h4 className="font-medium text-sm mb-1 text-gray-800">{title}</h4>
      <div className="space-y-1">
        <div className="h-2 bg-black/10 rounded w-full" />
        <div className="h-2 bg-black/10 rounded w-3/4" />
      </div>
    </div>
  )
}

export function HeroSection() {
  const { isAuthenticated } = useAuthStore()

  const features = [
    { icon: 'docs', label: 'Notes' },
    { icon: 'tasks', label: 'AI Chat' },
    { icon: 'calendar', label: 'Graph' },
    { icon: 'whiteboard', label: 'Recall' },
    { icon: 'daily-notes', label: 'Tags' },
  ]

  return (
    <section className="relative overflow-hidden bg-[#FDF6E3]">
      {/* Main content */}
      <div className="container mx-auto px-4 pt-28 pb-16">
        {/* Title area - at the top */}
        <div className="text-center max-w-4xl mx-auto">
          {/* Large Heading - Craft style serif italic */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="heading-serif mb-8 text-5xl md:text-6xl lg:text-7xl leading-[1.1]"
          >
            Your space for notes, ideas,
            <br />
            and knowledge
          </motion.h1>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mb-10"
          >
            <Button
              asChild
              size="lg"
              className="h-12 px-8 text-base font-medium rounded-full bg-foreground text-background hover:bg-foreground/90"
            >
              <Link href={isAuthenticated ? '/dashboard' : '/login'}>
                {isAuthenticated ? 'Go to Dashboard' : 'Try AI Notes Free'}
              </Link>
            </Button>
          </motion.div>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="heading-serif text-xl md:text-2xl text-foreground/70 mb-10"
          >
            AI Notes isn&apos;t just for one thing, it&apos;s for{' '}
            <span className="underline decoration-2 underline-offset-4">your</span> things.
          </motion.p>

          {/* Feature Icons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="flex flex-wrap items-center justify-center gap-8 md:gap-10 mb-12"
          >
            {features.map((feature) => (
              <FeatureIcon key={feature.label} icon={feature.icon} label={feature.label} />
            ))}
          </motion.div>
        </div>

        {/* Product Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="relative max-w-4xl mx-auto"
        >
          {/* Main window */}
          <div className="relative rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-2xl">
            {/* Window header */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 bg-gray-50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <span className="text-sm text-gray-500 ml-4">All Notes</span>
            </div>

            {/* Content area with cards */}
            <div className="p-6 bg-gray-50">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MockupCard title="Weekly Goals" color="bg-red-100" />
                <MockupCard title="Project Ideas" color="bg-blue-100" />
                <MockupCard title="Meeting Notes" color="bg-yellow-100" />
                <MockupCard title="Learning Log" color="bg-green-100" />
              </div>
            </div>
          </div>

          {/* Floating notepad decoration */}
          <div
            className="absolute -right-6 -bottom-6 w-36 h-44 bg-yellow-100 rounded-lg shadow-lg hidden lg:block rotate-[5deg]"
          >
            <div className="p-3 space-y-2">
              <div className="h-2 bg-yellow-300/50 rounded w-full" />
              <div className="h-2 bg-yellow-300/50 rounded w-4/5" />
              <div className="h-2 bg-yellow-300/50 rounded w-full" />
              <div className="h-2 bg-yellow-300/50 rounded w-3/5" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default HeroSection

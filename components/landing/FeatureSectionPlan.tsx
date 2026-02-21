'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { motion, useInView } from 'framer-motion'
import Link from 'next/link'

interface PlanCard {
  icon: string
  title: string
  mockup: React.ReactNode
}

// Tasks mockup
function TasksMockup() {
  return (
    <div className="space-y-2 text-xs">
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded bg-green-500 flex items-center justify-center text-white text-[10px]">✓</div>
        <span className="text-gray-600 line-through">Pack bags</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded border border-gray-300" />
        <span>Print tickets</span>
        <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded">Inbox</span>
      </div>
      <div className="flex items-center gap-2 text-blue-600">
        <span className="text-[10px]">Today</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded border border-gray-300" />
        <span>Set vacation auto-reply</span>
      </div>
    </div>
  )
}

// Reminders mockup
function RemindersMockup() {
  return (
    <div className="space-y-2 text-xs">
      <div className="flex items-center gap-2">
        <span className="font-mono text-gray-500">12:30</span>
        <span className="text-gray-400">・</span>
        <span>Zoom with Lena</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-gray-500">17:10</span>
        <span className="text-gray-400">・</span>
        <span>Check this page</span>
      </div>
    </div>
  )
}

// Journal mockup
function JournalMockup() {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-blue-600">Today</span>
      </div>
      <p className="text-xs text-gray-600 leading-relaxed italic">
        This note isn&apos;t urgent. It&apos;s observational. Its job is to hold fragments of the day...
      </p>
    </div>
  )
}

// Calendar mockup
function CalendarMockup() {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">30 Jan</span>
        <span className="text-blue-600">Today</span>
      </div>
      <div className="text-xs text-gray-500">Friday</div>
      <div className="grid grid-cols-7 gap-1 text-[10px] text-center">
        {[28, 29, 30, 31, 1, 2, 3].map((day, i) => (
          <div
            key={i}
            className={`p-1 rounded ${day === 30 ? 'bg-blue-500 text-white' : 'text-gray-400'}`}
          >
            {day}
          </div>
        ))}
      </div>
    </div>
  )
}

const planCards: PlanCard[] = [
  {
    icon: 'tasks',
    title: 'Tasks',
    mockup: <TasksMockup />,
  },
  {
    icon: 'reminders',
    title: 'Reminders',
    mockup: <RemindersMockup />,
  },
  {
    icon: 'journal',
    title: 'Journal',
    mockup: <JournalMockup />,
  },
  {
    icon: 'calendar',
    title: 'Calendar',
    mockup: <CalendarMockup />,
  },
]

function PlanCard({ card, index, isInView }: { card: PlanCard; index: number; isInView: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
      className="bg-white rounded-xl shadow-lg p-4 hover:shadow-xl transition-shadow"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Image
          src={`/assets/landing/icons/${card.icon}-icon.svg`}
          alt={card.title}
          width={20}
          height={20}
          className="opacity-60"
        />
        <span className="text-sm font-medium">{card.title}</span>
      </div>

      {/* Mockup content */}
      <div className="min-h-[100px]">
        {card.mockup}
      </div>
    </motion.div>
  )
}

export function FeatureSectionPlan() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} className="py-24 relative overflow-hidden bg-section-yellow paper-texture">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="max-w-2xl mb-12"
        >
          {/* Section label */}
          <span className="text-sm font-medium tracking-wide text-foreground/60 uppercase mb-4 block">
            PLAN
          </span>

          {/* Heading - Craft style */}
          <h2 className="heading-serif text-3xl md:text-4xl lg:text-5xl mb-6 leading-tight">
            Planning that doesn&apos;t
            <br />
            feel like work
          </h2>

          {/* Description */}
          <p className="text-base text-muted-foreground leading-relaxed">
            Keep your ideas and tasks together where they belong. AI Notes embeds
            tasks directly in your documents, keeping your best thinking connected
            to what needs to get done.
          </p>

          {/* Learn more link */}
          <Link
            href="/login"
            className="inline-flex items-center text-sm font-medium text-foreground hover:underline mt-6"
          >
            Learn more
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </motion.div>

        {/* Plan cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {planCards.map((card, index) => (
            <PlanCard key={card.title} card={card} index={index} isInView={isInView} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeatureSectionPlan

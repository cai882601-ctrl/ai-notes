'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { motion, useInView } from 'framer-motion'

interface UserProfile {
  name: string
  role: string
  useCases: string
  bgImage: number // 1-8 for avatar backgrounds
  initial: string
}

const userProfiles: UserProfile[] = [
  {
    name: 'ALEX',
    role: 'PRODUCT MANAGER',
    useCases: 'Notes, tasks, meeting summaries',
    bgImage: 1,
    initial: 'A',
  },
  {
    name: 'SARAH',
    role: 'CREATOR AND EDUCATOR',
    useCases: 'Lessons, scripts, daily sparks',
    bgImage: 2,
    initial: 'S',
  },
  {
    name: 'MIKE',
    role: 'WRITER AND PODCASTER',
    useCases: 'Show notes, book outlines, ideas',
    bgImage: 3,
    initial: 'M',
  },
  {
    name: 'EMILY',
    role: 'DEVELOPER',
    useCases: 'Code snippets, docs, learning logs',
    bgImage: 4,
    initial: 'E',
  },
  {
    name: 'DAVID',
    role: 'RESEARCHER',
    useCases: 'Papers, experiments, insights',
    bgImage: 5,
    initial: 'D',
  },
  {
    name: 'LISA',
    role: 'ENTREPRENEUR',
    useCases: 'Business plans, goals, tracking',
    bgImage: 6,
    initial: 'L',
  },
  {
    name: 'JAMES',
    role: 'STUDENT',
    useCases: 'Course notes, projects, tasks',
    bgImage: 7,
    initial: 'J',
  },
  {
    name: 'NINA',
    role: 'DESIGNER',
    useCases: 'Mood boards, references, briefs',
    bgImage: 8,
    initial: 'N',
  },
]

function UserCard({ user, index }: { user: UserProfile; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="flex-shrink-0 w-[220px] rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
    >
      {/* Colorful background with avatar */}
      <div className="relative h-[180px] overflow-hidden">
        <Image
          src={`/assets/landing/avatar-bg-${user.bgImage}.png`}
          alt=""
          fill
          className="object-cover"
        />
        {/* Avatar circle with initial */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center">
          <span className="text-2xl font-bold text-gray-700">{user.initial}</span>
        </div>
      </div>

      {/* User info */}
      <div className="bg-white dark:bg-gray-800 p-4 text-center">
        <div className="flex items-center justify-center gap-1 mb-1">
          <span className="text-sm font-bold tracking-wide">{user.name}</span>
          <span className="text-sm text-muted-foreground">,</span>
        </div>
        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-3">
          {user.role}
        </p>
        <p className="heading-serif text-sm text-foreground/80">
          {user.useCases}
        </p>
      </div>
    </motion.div>
  )
}

export function UseCasesCarousel() {
  const containerRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(containerRef, { once: true, margin: '-100px' })

  return (
    <section ref={containerRef} className="py-20 overflow-hidden bg-background">
      <div className="container mx-auto px-4 mb-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <h2 className="heading-serif-normal text-3xl md:text-4xl mb-4">
            How people use AI Notes
          </h2>
        </motion.div>
      </div>

      {/* Scrolling cards container */}
      <div className="relative">
        {/* Left fade */}
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
        {/* Right fade */}
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

        {/* Single row - auto scrolling */}
        <div className="flex gap-6 py-4 px-8 animate-scroll-left">
          {[...userProfiles, ...userProfiles].map((user, index) => (
            <UserCard key={`user-${index}`} user={user} index={index % 8} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default UseCasesCarousel

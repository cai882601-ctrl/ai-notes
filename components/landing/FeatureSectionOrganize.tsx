'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { motion, useInView } from 'framer-motion'
import Link from 'next/link'

interface OrganizeCard {
  title: string
  subtitle: string
  description: string
  mountainBg: string
  preview: React.ReactNode
}

// Spaces preview mockup
function SpacesPreview() {
  return (
    <div className="absolute bottom-4 left-4 right-4">
      <div className="bg-white/95 backdrop-blur rounded-lg shadow-lg p-3 space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-purple-200 flex items-center justify-center text-[10px]">🏠</div>
          <span className="text-xs font-medium">Personal</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-blue-200 flex items-center justify-center text-[10px]">💼</div>
          <span className="text-xs font-medium">Work</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-green-200 flex items-center justify-center text-[10px]">📚</div>
          <span className="text-xs font-medium">Learning</span>
        </div>
      </div>
    </div>
  )
}

// Folders & Tags preview mockup
function FoldersTagsPreview() {
  return (
    <div className="absolute bottom-4 left-4 right-4">
      <div className="bg-white/95 backdrop-blur rounded-lg shadow-lg p-3">
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-[10px] text-gray-500">📁</span>
          <span className="text-xs">Projects</span>
          <span className="text-[10px] text-gray-400">›</span>
          <span className="text-xs">AI Notes</span>
        </div>
        <div className="flex flex-wrap gap-1">
          <span className="text-[10px] px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded">work</span>
          <span className="text-[10px] px-1.5 py-0.5 bg-purple-100 text-purple-600 rounded">ideas</span>
          <span className="text-[10px] px-1.5 py-0.5 bg-green-100 text-green-600 rounded">active</span>
        </div>
      </div>
    </div>
  )
}

// Collections preview mockup
function CollectionsPreview() {
  return (
    <div className="absolute bottom-4 left-4 right-4">
      <div className="bg-white/95 backdrop-blur rounded-lg shadow-lg p-3 space-y-1.5">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-gradient-to-br from-orange-300 to-red-400" />
          <span className="text-xs">Reading List</span>
          <span className="text-[10px] text-gray-400 ml-auto">12</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-gradient-to-br from-blue-300 to-purple-400" />
          <span className="text-xs">Research</span>
          <span className="text-[10px] text-gray-400 ml-auto">8</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-gradient-to-br from-green-300 to-teal-400" />
          <span className="text-xs">Inspiration</span>
          <span className="text-[10px] text-gray-400 ml-auto">24</span>
        </div>
      </div>
    </div>
  )
}

const organizeCards: OrganizeCard[] = [
  {
    title: 'Spaces',
    subtitle: 'SEPARATE WORLDS',
    description: 'Keep personal and work completely separate',
    mountainBg: 'mountain_purple_bg.png',
    preview: <SpacesPreview />,
  },
  {
    title: 'Folders & Tags',
    subtitle: 'FLEXIBLE STRUCTURE',
    description: 'Organize your way with nested folders and tags',
    mountainBg: 'mountain_blue_bg.png',
    preview: <FoldersTagsPreview />,
  },
  {
    title: 'Collections',
    subtitle: 'CURATED GROUPS',
    description: 'Group related notes without moving them',
    mountainBg: 'mountain_green_bg.png',
    preview: <CollectionsPreview />,
  },
]

function OrganizeCardComponent({
  card,
  index,
  isInView,
}: {
  card: OrganizeCard
  index: number
  isInView: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.2 + index * 0.15 }}
      className="relative h-[320px] rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow group"
    >
      {/* Mountain gradient background */}
      <Image
        src={`/assets/landing/${card.mountainBg}`}
        alt=""
        fill
        className="object-cover"
      />

      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

      {/* Title at top */}
      <div className="absolute top-4 left-4 right-4 text-white">
        <span className="text-[10px] tracking-wider opacity-80">{card.subtitle}</span>
        <h3 className="text-xl font-semibold">{card.title}</h3>
        <p className="text-sm opacity-90 mt-1">{card.description}</p>
      </div>

      {/* Preview mockup */}
      {card.preview}
    </motion.div>
  )
}

export function FeatureSectionOrganize() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} className="py-24 relative overflow-hidden bg-section-mint paper-texture">
      <div className="container mx-auto px-4">
        {/* Header - right aligned like Craft.do */}
        <div className="grid lg:grid-cols-2 gap-12 mb-12">
          <div /> {/* Empty left column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
          >
            {/* Section label */}
            <span className="text-sm font-medium tracking-wide text-foreground/60 uppercase mb-4 block">
              ORGANIZE
            </span>

            {/* Heading - Craft style */}
            <h2 className="heading-serif text-3xl md:text-4xl lg:text-5xl mb-6 leading-tight">
              Organize the way
              <br />
              you think
            </h2>

            {/* Description */}
            <p className="text-base text-muted-foreground leading-relaxed max-w-md">
              Everyone&apos;s mind works differently. AI Notes gives you the tools
              to organize your way — with spaces, folders, tags, or collections.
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
        </div>

        {/* Three cards with mountain backgrounds */}
        <div className="grid md:grid-cols-3 gap-6">
          {organizeCards.map((card, index) => (
            <OrganizeCardComponent key={card.title} card={card} index={index} isInView={isInView} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeatureSectionOrganize

'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { FileText, Brain, Sparkles, Zap, BookOpen, Lightbulb } from 'lucide-react'

interface ShowcaseCardProps {
  title: string
  category: string
  color: string
  icon: React.ReactNode
  size?: 'small' | 'medium' | 'large'
  image?: string // Optional image URL
}

function ShowcaseCard({ title, category, color, icon, size = 'medium', image }: ShowcaseCardProps) {
  const heights = {
    small: 'h-64',
    medium: 'h-80',
    large: 'h-96',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className={`${heights[size]} rounded-xl overflow-hidden cursor-pointer group relative`}
      style={{ backgroundColor: color }}
    >
      {/* Background Image (if provided) */}
      {image && (
        <div className="absolute inset-0">
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          {/* Category color overlay for visual variety */}
          <div
            className="absolute inset-0 mix-blend-overlay opacity-60"
            style={{ backgroundColor: color }}
          />
          {/* Gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        </div>
      )}

      {/* Content */}
      <div className="relative h-full p-6 flex flex-col justify-between z-10">
        <div className="flex items-start justify-between">
          <span className="text-xs font-medium text-white/70 uppercase tracking-wider">
            {category}
          </span>
          <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
            {icon}
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white group-hover:text-white/90 transition-colors">
            {title}
          </h3>
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-white/50" />
            <div className="h-1 flex-1 rounded bg-white/20" />
          </div>
        </div>
      </div>
    </motion.div>
  )
}

interface ShowcaseItem {
  title: string
  category: string
  color: string
  icon: React.ReactNode
  size: 'small' | 'medium' | 'large'
  image?: string // Add image URL here when available
}

export function ShowcaseGallery() {
  // Product UI mockup images with category-specific color overlays
  const showcases: ShowcaseItem[] = [
    {
      title: 'Meeting Notes with AI Summary',
      category: 'Productivity',
      color: '#FF6B35', // Orange
      icon: <FileText className="w-4 h-4" />,
      size: 'large',
      image: '/showcase/meeting-notes.png',
    },
    {
      title: 'Research Paper Analysis',
      category: 'Academic',
      color: '#4ECDC4', // Teal
      icon: <BookOpen className="w-4 h-4" />,
      size: 'medium',
      image: '/showcase/research-paper.png',
    },
    {
      title: 'Creative Brainstorming',
      category: 'Ideas',
      color: '#9B5DE5', // Purple
      icon: <Lightbulb className="w-4 h-4" />,
      size: 'small',
      image: '/showcase/brainstorming.png',
    },
    {
      title: 'Technical Documentation',
      category: 'Engineering',
      color: '#00F5D4', // Cyan
      icon: <Zap className="w-4 h-4" />,
      size: 'medium',
      image: '/showcase/tech-docs.png',
    },
    {
      title: 'AI-Powered Knowledge Base',
      category: 'Knowledge',
      color: '#22C55E', // Green (primary)
      icon: <Brain className="w-4 h-4" />,
      size: 'large',
      image: '/showcase/knowledge-base.png',
    },
    {
      title: 'Daily Journal & Reflection',
      category: 'Personal',
      color: '#F72585', // Pink
      icon: <Sparkles className="w-4 h-4" />,
      size: 'small',
      image: '/showcase/daily-journal.png',
    },
    {
      title: 'Project Planning',
      category: 'Work',
      color: '#3A86FF', // Blue
      icon: <FileText className="w-4 h-4" />,
      size: 'medium',
      image: '/showcase/project-planning.png',
    },
    {
      title: 'Learning Notes',
      category: 'Education',
      color: '#FFBE0B', // Yellow
      icon: <BookOpen className="w-4 h-4" />,
      size: 'small',
      image: '/showcase/learning-notes.png',
    },
  ]

  return (
    <section className="py-24 md:py-32 lg:py-40 bg-background overflow-hidden">
      {/* Section Header - contained */}
      <div className="container mx-auto px-4 md:px-8 lg:px-12 mb-16 md:mb-20">
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-sm text-primary font-medium tracking-wider uppercase mb-4"
          >
            Use Cases
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6"
          >
            Built for every workflow
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg text-muted-foreground"
          >
            From quick meeting notes to deep research, AI Notes adapts to how you think.
          </motion.p>
        </div>
      </div>

      {/* Masonry Grid - full width edge-to-edge */}
      <div className="px-3 md:px-4">
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 2xl:columns-5 gap-3 md:gap-4 space-y-3 md:space-y-4">
          {showcases.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: index * 0.05 }}
              className="break-inside-avoid"
            >
              <ShowcaseCard {...item} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ShowcaseGallery

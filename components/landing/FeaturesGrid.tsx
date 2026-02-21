'use client'

import { motion } from 'framer-motion'
import {
  Brain,
  Search,
  Tags,
  Network,
  Clock,
  FileDown,
  MessageSquare,
  Sparkles,
} from 'lucide-react'
import { GlassCard } from '@/components/effects/GlassCard'

interface FeatureItem {
  icon: React.ReactNode
  title: string
  description: string
  color: string
  gradient: string
}

const features: FeatureItem[] = [
  {
    icon: <MessageSquare className="h-6 w-6" />,
    title: 'AI Chat Assistant',
    description: 'Have natural conversations about your notes. Ask questions and get instant answers.',
    color: '#3B82F6',
    gradient: 'from-blue-500/20 to-blue-600/10',
  },
  {
    icon: <Brain className="h-6 w-6" />,
    title: 'Ask Your Notes',
    description: 'RAG-powered search that understands context and finds exactly what you need.',
    color: '#8B5CF6',
    gradient: 'from-purple-500/20 to-purple-600/10',
  },
  {
    icon: <Network className="h-6 w-6" />,
    title: 'Knowledge Graph',
    description: 'Visualize connections between your ideas with an interactive graph.',
    color: '#22C55E',
    gradient: 'from-green-500/20 to-green-600/10',
  },
  {
    icon: <Clock className="h-6 w-6" />,
    title: 'Smart Recall',
    description: 'AI suggests notes you should revisit based on spaced repetition.',
    color: '#F97316',
    gradient: 'from-orange-500/20 to-orange-600/10',
  },
  {
    icon: <Tags className="h-6 w-6" />,
    title: 'Smart Tags',
    description: 'Organize notes with tags. Auto-suggestions and quick filtering.',
    color: '#EC4899',
    gradient: 'from-pink-500/20 to-pink-600/10',
  },
  {
    icon: <Search className="h-6 w-6" />,
    title: 'Powerful Search',
    description: 'Full-text search with history, time filters, and tag filtering.',
    color: '#06B6D4',
    gradient: 'from-cyan-500/20 to-cyan-600/10',
  },
  {
    icon: <FileDown className="h-6 w-6" />,
    title: 'Import & Export',
    description: 'Bring your notes from anywhere. Export as Markdown or ZIP.',
    color: '#F59E0B',
    gradient: 'from-yellow-500/20 to-yellow-600/10',
  },
  {
    icon: <Sparkles className="h-6 w-6" />,
    title: 'Beautiful Editor',
    description: 'Distraction-free Markdown editor with live preview and syntax highlighting.',
    color: '#22C55E',
    gradient: 'from-green-500/20 to-emerald-600/10',
  },
]

function FeatureCard({ feature, index }: { feature: FeatureItem; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <GlassCard
        variant="default"
        hoverEffect
        glowColor={feature.color}
        className="h-full p-6"
      >
        {/* Icon with gradient background */}
        <div
          className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.gradient} mb-4`}
        >
          <div style={{ color: feature.color }}>{feature.icon}</div>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>

        {/* Description */}
        <p className="text-muted-foreground text-sm leading-relaxed">
          {feature.description}
        </p>
      </GlassCard>
    </motion.div>
  )
}

export function FeaturesGrid() {
  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-muted/30" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section header */}
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-sm text-primary font-medium tracking-wider uppercase mb-4"
          >
            Features
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6"
          >
            Everything you need to
            <br />
            <span className="gradient-text-cool">think better</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
          >
            AI Notes combines powerful note-taking with intelligent features
            to help you capture, organize, and recall information effortlessly.
          </motion.p>
        </div>

        {/* Features grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturesGrid

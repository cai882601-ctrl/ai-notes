'use client'

import { motion } from 'framer-motion'
import { Sparkles, Brain, FileText } from 'lucide-react'

interface MockScreenProps {
  variant: 'editor' | 'sidebar' | 'chat'
  className?: string
}

function MockScreen({ variant, className = '' }: MockScreenProps) {
  if (variant === 'sidebar') {
    return (
      <div
        className={`rounded-xl border border-border/30 bg-card/90 backdrop-blur-sm shadow-2xl shadow-primary/10 overflow-hidden ${className}`}
      >
        <div className="p-4">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-semibold text-sm">AI Notes</span>
          </div>
          <div className="space-y-2">
            {['Meeting Notes', 'Research', 'Ideas', 'Project A'].map((item, i) => (
              <div
                key={item}
                className={`rounded-lg p-2.5 text-xs ${
                  i === 0 ? 'bg-primary/10 border border-primary/20 text-primary' : 'bg-muted/50 text-muted-foreground'
                }`}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (variant === 'editor') {
    return (
      <div
        className={`rounded-xl border border-border/30 bg-card/90 backdrop-blur-sm shadow-2xl shadow-primary/10 overflow-hidden ${className}`}
      >
        <div className="border-b border-border/30 px-4 py-2 flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">meeting-notes.md</span>
        </div>
        <div className="p-4 space-y-3">
          <div className="h-6 w-3/4 rounded bg-foreground/20" />
          <div className="space-y-2">
            <div className="h-3 w-full rounded bg-foreground/10" />
            <div className="h-3 w-5/6 rounded bg-foreground/10" />
            <div className="h-3 w-4/6 rounded bg-foreground/10" />
          </div>
          <div className="h-20 w-full rounded bg-primary/5 border border-primary/10 flex items-center justify-center">
            <span className="text-xs text-primary/60">Code Block</span>
          </div>
          <div className="space-y-2">
            <div className="h-3 w-full rounded bg-foreground/10" />
            <div className="h-3 w-3/4 rounded bg-foreground/10" />
          </div>
        </div>
      </div>
    )
  }

  // Chat variant
  return (
    <div
      className={`rounded-xl border border-primary/30 bg-card/95 backdrop-blur-sm shadow-2xl shadow-primary/20 overflow-hidden ${className}`}
    >
      <div className="border-b border-primary/20 px-4 py-2 flex items-center gap-2 bg-primary/5">
        <Brain className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-primary">AI Assistant</span>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex gap-2">
          <div className="h-6 w-6 rounded-full bg-muted/50 flex-shrink-0" />
          <div className="flex-1 space-y-1">
            <div className="h-3 w-full rounded bg-foreground/10" />
            <div className="h-3 w-3/4 rounded bg-foreground/10" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <div className="bg-primary/10 rounded-lg p-2 max-w-[80%]">
            <div className="h-3 w-32 rounded bg-primary/30" />
          </div>
        </div>
        <div className="flex gap-2">
          <div className="h-6 w-6 rounded-full bg-primary/20 flex-shrink-0 flex items-center justify-center">
            <Brain className="h-3 w-3 text-primary" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="h-3 w-full rounded bg-foreground/10" />
            <div className="h-3 w-5/6 rounded bg-foreground/10" />
            <div className="h-3 w-4/6 rounded bg-foreground/10" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProductShowcase() {
  return (
    <div className="relative w-full max-w-4xl mx-auto h-[400px] md:h-[500px]">
      {/* Screenshot 1 - Sidebar (back left) */}
      <motion.div
        initial={{ opacity: 0, y: 60, rotate: -8 }}
        animate={{ opacity: 1, y: 0, rotate: -5 }}
        transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
        className="absolute left-0 md:left-8 top-8 w-40 md:w-52 z-10"
      >
        <MockScreen variant="sidebar" />
      </motion.div>

      {/* Screenshot 2 - Editor (center back) */}
      <motion.div
        initial={{ opacity: 0, y: 60, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
        className="absolute left-1/2 -translate-x-1/2 top-0 w-64 md:w-80 z-20"
      >
        <MockScreen variant="editor" />
      </motion.div>

      {/* Screenshot 3 - AI Chat (front right) */}
      <motion.div
        initial={{ opacity: 0, y: 60, rotate: 8 }}
        animate={{ opacity: 1, y: 0, rotate: 3 }}
        transition={{ duration: 0.8, delay: 0.6, ease: 'easeOut' }}
        className="absolute right-0 md:right-8 top-24 md:top-32 w-48 md:w-64 z-30"
      >
        <MockScreen variant="chat" />
      </motion.div>

      {/* Glow effects */}
      <div className="absolute left-1/4 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute right-1/4 top-1/3 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none" />
    </div>
  )
}

export default ProductShowcase

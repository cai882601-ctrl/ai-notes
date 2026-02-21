'use client'

import { useState } from 'react'
import { Sparkles, Wand2, FileText, Lightbulb, MessageSquare } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const AI_FEATURES = [
  {
    id: 'summarize',
    icon: FileText,
    title: 'Summarize',
    description: 'Get a concise summary of any document',
    color: 'bg-blue-100 text-blue-600'
  },
  {
    id: 'brainstorm',
    icon: Lightbulb,
    title: 'Brainstorm',
    description: 'Generate creative ideas on any topic',
    color: 'bg-yellow-100 text-yellow-600'
  },
  {
    id: 'expand',
    icon: Wand2,
    title: 'Expand',
    description: 'Elaborate on your ideas with AI assistance',
    color: 'bg-purple-100 text-purple-600'
  },
  {
    id: 'rewrite',
    icon: MessageSquare,
    title: 'Rewrite',
    description: 'Improve clarity and tone of your writing',
    color: 'bg-green-100 text-green-600'
  }
]

export default function ImaginePage() {
  const [prompt, setPrompt] = useState('')

  const handleGenerate = () => {
    toast.info('AI generation is coming soon! Stay tuned for updates.')
  }

  const handleFeatureClick = (featureId: string) => {
    const prompts: Record<string, string> = {
      summarize: 'Summarize the key points of...',
      brainstorm: 'Give me creative ideas for...',
      expand: 'Expand on this concept:',
      rewrite: 'Rewrite this text to be more clear:'
    }
    setPrompt(prompts[featureId] || '')
  }

  return (
    <div className="flex-1 min-w-0 bg-[var(--craft-bg-primary)] min-h-[calc(100vh-64px)]">
      {/* Page Header */}
      <div className="px-6 py-4 border-b border-[var(--craft-border)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[var(--craft-accent-light)]">
              <Sparkles className="h-5 w-5 text-[var(--craft-accent)]" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-[var(--craft-text-primary)]">Imagine</h1>
              <p className="text-sm text-[var(--craft-text-secondary)]">
                AI-powered creativity at your fingertips
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <div className="mx-6 mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950">
        <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
          AI Image Generation — Coming Soon
        </p>
        <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
          This feature is under development. Check back later for updates.
        </p>
      </div>

      {/* AI Features Grid */}
      <div className="p-6">
        <h2 className="text-sm font-semibold text-[var(--craft-text-primary)] mb-4">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {AI_FEATURES.map((feature, index) => (
            <motion.button
              key={feature.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleFeatureClick(feature.id)}
              className="flex flex-col items-start p-4 rounded-xl border border-[var(--craft-border)] hover:bg-[var(--craft-bg-hover)] transition-all text-left"
            >
              <div className={cn('p-2 rounded-lg mb-3', feature.color)}>
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-medium text-[var(--craft-text-primary)]">{feature.title}</h3>
              <p className="text-xs text-[var(--craft-text-secondary)] mt-1">{feature.description}</p>
            </motion.button>
          ))}
        </div>

        {/* Input Area */}
        <div className="max-w-3xl mx-auto">
          <div className="bg-[var(--craft-bg-secondary)] rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-[var(--craft-text-primary)] mb-4">Ask AI Anything</h2>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="What would you like to create or explore?"
                className="w-full h-32 p-4 text-sm bg-[var(--craft-bg-card)] border border-[var(--craft-border)] rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-[var(--craft-accent)]/20 focus:border-[var(--craft-accent)] transition-all"
              />
              <div className="flex justify-end mt-4">
                <Button
                  onClick={handleGenerate}
                  disabled
                  className="gap-2 opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  Generate
                </Button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

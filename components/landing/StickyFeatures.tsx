'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Brain, FileText, Zap, Users, Sparkles, ArrowRight } from 'lucide-react'

interface Feature {
  id: string
  icon: React.ReactNode
  title: string
  description: string
  demo: React.ReactNode
}

// Mock product demos
function AIDemoScreen() {
  return (
    <div className="rounded-2xl border border-border/30 bg-card/90 backdrop-blur-sm overflow-hidden shadow-2xl">
      <div className="border-b border-border/30 px-6 py-4 flex items-center gap-3 bg-primary/5">
        <Brain className="h-5 w-5 text-primary" />
        <span className="text-base font-medium">AI Assistant</span>
        <div className="ml-auto flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/50" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
          <div className="w-3 h-3 rounded-full bg-green-500/50" />
        </div>
      </div>
      <div className="p-6 space-y-5">
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-muted flex-shrink-0" />
          <div className="flex-1 space-y-2.5">
            <div className="h-3.5 w-full rounded bg-foreground/10" />
            <div className="h-3.5 w-3/4 rounded bg-foreground/10" />
          </div>
        </div>
        <div className="flex gap-4 justify-end">
          <div className="bg-primary/10 rounded-xl p-4 max-w-[80%]">
            <p className="text-base text-primary">Summarize my meeting notes from today</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex-shrink-0 flex items-center justify-center">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 space-y-3 bg-card rounded-xl p-5 border border-border/30">
            <div className="h-3.5 w-full rounded bg-foreground/10" />
            <div className="h-3.5 w-5/6 rounded bg-foreground/10" />
            <div className="h-3.5 w-4/6 rounded bg-foreground/10" />
            <div className="h-3.5 w-3/4 rounded bg-foreground/10" />
            <div className="mt-4 pt-4 border-t border-border/30">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>Key points extracted from 3 notes</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-4 justify-end">
          <div className="bg-muted/50 rounded-xl p-4 max-w-[80%]">
            <p className="text-base text-muted-foreground">What about action items?</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function EditorDemoScreen() {
  return (
    <div className="rounded-2xl border border-border/30 bg-card/90 backdrop-blur-sm overflow-hidden shadow-2xl">
      <div className="border-b border-border/30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-5 w-5 text-muted-foreground" />
          <span className="text-base font-medium">project-notes.md</span>
        </div>
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/50" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
          <div className="w-3 h-3 rounded-full bg-green-500/50" />
        </div>
      </div>
      <div className="p-6 font-mono text-base space-y-3">
        <div className="text-primary text-xl font-bold"># Project Overview</div>
        <div className="text-muted-foreground leading-relaxed">Building an AI-powered note-taking app that helps teams collaborate more effectively and capture knowledge efficiently.</div>
        <div className="mt-6 text-primary text-lg font-semibold">## Key Features</div>
        <div className="text-muted-foreground">- Markdown support with live preview</div>
        <div className="text-muted-foreground">- AI-powered Q&amp;A and summarization</div>
        <div className="text-muted-foreground">- Real-time collaborative editing</div>
        <div className="text-muted-foreground">- Smart organization with tags</div>
        <div className="mt-6 text-primary text-lg font-semibold">## Getting Started</div>
        <div className="mt-3 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <code className="text-sm text-primary block">const ai = new AIAssistant()</code>
          <code className="text-sm text-primary block mt-1">await ai.connect(workspace)</code>
        </div>
        <div className="mt-4 text-muted-foreground">
          <span className="text-primary">**Pro tip:**</span> Use Cmd+K to open AI assistant anywhere.
        </div>
      </div>
    </div>
  )
}

function OrganizeDemoScreen() {
  const noteCards = [
    { title: 'Q4 Planning', date: 'Today', color: 'bg-blue-500' },
    { title: 'Team Standup', date: 'Yesterday', color: 'bg-green-500' },
    { title: 'Product Ideas', date: 'Dec 15', color: 'bg-purple-500' },
    { title: 'Research Notes', date: 'Dec 14', color: 'bg-orange-500' },
    { title: 'Meeting Summary', date: 'Dec 12', color: 'bg-pink-500' },
    { title: 'Sprint Retro', date: 'Dec 10', color: 'bg-cyan-500' },
  ]

  return (
    <div className="rounded-2xl border border-border/30 bg-card/90 backdrop-blur-sm overflow-hidden shadow-2xl">
      <div className="flex min-h-[400px]">
        <div className="w-56 border-r border-border/30 p-5 bg-card/50">
          <div className="flex items-center gap-2 mb-5">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="text-base font-semibold">AI Notes</span>
          </div>
          <div className="space-y-1.5">
            {['Work', 'Personal', 'Ideas', 'Archive'].map((folder, i) => (
              <div
                key={folder}
                className={`text-sm px-3 py-2 rounded-lg ${i === 0 ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-muted/50'}`}
              >
                {folder}
              </div>
            ))}
          </div>
          <div className="mt-5 pt-5 border-t border-border/30">
            <div className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">Tags</div>
            <div className="flex flex-wrap gap-1.5">
              {['#urgent', '#review', '#idea', '#draft'].map((tag) => (
                <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-5 pt-5 border-t border-border/30">
            <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Recent</div>
            <div className="text-sm text-muted-foreground">12 notes this week</div>
          </div>
        </div>
        <div className="flex-1 p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-muted-foreground">Work</span>
            <span className="text-xs text-muted-foreground">6 notes</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {noteCards.map((note, i) => (
              <div key={i} className="p-4 rounded-xl bg-muted/30 border border-border/30 hover:border-primary/30 transition-colors cursor-pointer">
                <div className="flex items-center gap-2 mb-3">
                  <div className={`w-2 h-2 rounded-full ${note.color}`} />
                  <span className="text-sm font-medium">{note.title}</span>
                </div>
                <div className="h-3 w-full rounded bg-foreground/10 mb-2" />
                <div className="h-3 w-4/5 rounded bg-foreground/10 mb-2" />
                <div className="h-3 w-2/3 rounded bg-foreground/10" />
                <div className="mt-3 text-xs text-muted-foreground">{note.date}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function CollabDemoScreen() {
  return (
    <div className="rounded-2xl border border-border/30 bg-card/90 backdrop-blur-sm overflow-hidden shadow-2xl">
      <div className="border-b border-border/30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="h-5 w-5 text-muted-foreground" />
          <span className="text-base font-medium">Team Workspace</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">5 online</span>
          <div className="flex -space-x-2">
            {['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500'].map((color, i) => (
              <div key={i} className={`w-7 h-7 rounded-full ${color} border-2 border-card`} />
            ))}
            <div className="w-7 h-7 rounded-full bg-muted border-2 border-card flex items-center justify-center text-xs font-medium">
              +3
            </div>
          </div>
        </div>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex-shrink-0 flex items-center justify-center text-white text-xs font-medium">A</div>
            <div className="flex-1 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
              <div className="text-sm text-blue-400 mb-2 font-medium">Alex is editing...</div>
              <div className="space-y-2">
                <div className="h-3 w-full rounded bg-foreground/10" />
                <div className="h-3 w-4/5 rounded bg-foreground/10" />
              </div>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-green-500 flex-shrink-0 flex items-center justify-center text-white text-xs font-medium">S</div>
            <div className="flex-1 p-4 rounded-xl bg-muted/50">
              <div className="text-sm text-muted-foreground mb-2">Sarah commented</div>
              <div className="text-base">Great insights! Let&apos;s discuss this in our standup meeting tomorrow.</div>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-purple-500 flex-shrink-0 flex items-center justify-center text-white text-xs font-medium">M</div>
            <div className="flex-1 p-4 rounded-xl bg-muted/50">
              <div className="text-sm text-muted-foreground mb-2">Mike suggested</div>
              <div className="text-base">I think we should also add a section about timeline.</div>
              <div className="mt-3 flex gap-2">
                <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">+1 from Alex</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <div className="flex-1 px-4 py-3 rounded-xl bg-muted/30 border border-border/30 text-muted-foreground text-sm">
              Write a comment...
            </div>
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <ArrowRight className="w-5 h-5 text-primary-foreground" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const features: Feature[] = [
  {
    id: 'ai',
    icon: <Brain className="w-5 h-5" />,
    title: 'AI Assistant',
    description: 'Ask questions about your notes and get intelligent answers. Summarize, explain, or find connections in your content.',
    demo: <AIDemoScreen />,
  },
  {
    id: 'editor',
    icon: <FileText className="w-5 h-5" />,
    title: 'Rich Editor',
    description: 'Write with a beautiful Markdown editor with syntax highlighting and real-time preview. Code blocks, tables, and more.',
    demo: <EditorDemoScreen />,
  },
  {
    id: 'organize',
    icon: <Zap className="w-5 h-5" />,
    title: 'Smart Organize',
    description: 'Keep your notes organized with folders, tags, and smart search. Find anything in seconds.',
    demo: <OrganizeDemoScreen />,
  },
  {
    id: 'collaborate',
    icon: <Users className="w-5 h-5" />,
    title: 'Team Collaborate',
    description: 'Share notes with your team, leave comments, and work together in real-time.',
    demo: <CollabDemoScreen />,
  },
]

export function StickyFeatures() {
  const [activeFeature, setActiveFeature] = useState(features[0].id)
  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const containerRef = useRef<HTMLDivElement>(null)

  // Scroll-Spy using Intersection Observer
  useEffect(() => {
    const observers: IntersectionObserver[] = []

    features.forEach((feature) => {
      const element = sectionRefs.current.get(feature.id)
      if (!element) return

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            // When section enters viewport (from top 40% to bottom)
            if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
              setActiveFeature(feature.id)
            }
          })
        },
        {
          root: null,
          rootMargin: '-20% 0px -50% 0px', // Trigger when section is in upper-middle of viewport
          threshold: [0.3, 0.5, 0.7],
        }
      )

      observer.observe(element)
      observers.push(observer)
    })

    return () => {
      observers.forEach((observer) => observer.disconnect())
    }
  }, [])

  // Scroll to section when clicking nav
  const scrollToSection = (featureId: string) => {
    const element = sectionRefs.current.get(featureId)
    if (element) {
      const offset = 120 // Account for sticky header
      const elementPosition = element.getBoundingClientRect().top + window.scrollY
      window.scrollTo({
        top: elementPosition - offset,
        behavior: 'smooth',
      })
    }
  }

  return (
    <section ref={containerRef} className="py-24 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mb-16"
        >
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
            Create,
            <br />
            collaborate,
            <br />
            and go live
          </h2>
        </motion.div>

        {/* Features layout - Scroll-Spy Style */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
          {/* Left: Sticky navigation */}
          <div className="lg:w-1/3">
            <div className="lg:sticky lg:top-32 space-y-1">
              {features.map((feature) => (
                <button
                  key={feature.id}
                  onClick={() => scrollToSection(feature.id)}
                  className={`w-full text-left p-4 rounded-lg transition-all duration-300 ${
                    activeFeature === feature.id
                      ? 'bg-primary/5 border-l-2 border-primary'
                      : 'hover:bg-muted/30 border-l-2 border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={activeFeature === feature.id ? 'text-primary' : 'text-muted-foreground'}>
                      {feature.icon}
                    </span>
                    <span className={`text-lg font-semibold ${
                      activeFeature === feature.id ? 'text-foreground' : 'text-muted-foreground'
                    }`}>
                      {feature.title}
                    </span>
                  </div>
                  {/* Always show description for active item */}
                  <motion.div
                    initial={false}
                    animate={{
                      height: activeFeature === feature.id ? 'auto' : 0,
                      opacity: activeFeature === feature.id ? 1 : 0,
                    }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <p className="text-muted-foreground text-sm leading-relaxed mt-2 pl-8">
                      {feature.description}
                    </p>
                    <span className="inline-flex items-center text-sm text-primary hover:underline cursor-pointer mt-2 pl-8">
                      Learn more <ArrowRight className="ml-1 w-3 h-3" />
                    </span>
                  </motion.div>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Stacked content sections (scroll through them) */}
          <div className="lg:w-2/3 space-y-32">
            {features.map((feature) => (
              <div
                key={feature.id}
                ref={(el) => {
                  if (el) sectionRefs.current.set(feature.id, el)
                }}
                className="scroll-mt-32"
              >
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.5 }}
                  className="min-h-[500px] flex items-center justify-center"
                >
                  <div className="w-full max-w-3xl">
                    {feature.demo}
                  </div>
                </motion.div>
                {/* Mobile: Show title below demo */}
                <div className="lg:hidden mt-6 text-center">
                  <h3 className="text-2xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default StickyFeatures

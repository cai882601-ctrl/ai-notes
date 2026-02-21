'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Palette, Moon, Sun } from 'lucide-react'

interface ThemePreview {
  name: string
  colors: {
    bg: string
    card: string
    primary: string
    text: string
    muted: string
  }
}

const themes: ThemePreview[] = [
  {
    name: 'Default Light',
    colors: { bg: '#FAFAFA', card: '#FFFFFF', primary: '#22C55E', text: '#171717', muted: '#737373' },
  },
  {
    name: 'Ocean Blue',
    colors: { bg: '#F0F9FF', card: '#FFFFFF', primary: '#0EA5E9', text: '#0C4A6E', muted: '#64748B' },
  },
  {
    name: 'Forest',
    colors: { bg: '#F0FDF4', card: '#FFFFFF', primary: '#16A34A', text: '#14532D', muted: '#6B7280' },
  },
  {
    name: 'Sunset',
    colors: { bg: '#FFF7ED', card: '#FFFFFF', primary: '#F97316', text: '#7C2D12', muted: '#78716C' },
  },
  {
    name: 'Lavender',
    colors: { bg: '#FAF5FF', card: '#FFFFFF', primary: '#A855F7', text: '#581C87', muted: '#9CA3AF' },
  },
  {
    name: 'Rose',
    colors: { bg: '#FFF1F2', card: '#FFFFFF', primary: '#F43F5E', text: '#881337', muted: '#9CA3AF' },
  },
  {
    name: 'Dark Mode',
    colors: { bg: '#0A0A0A', card: '#171717', primary: '#22C55E', text: '#FAFAFA', muted: '#A3A3A3' },
  },
  {
    name: 'Midnight',
    colors: { bg: '#0F172A', card: '#1E293B', primary: '#3B82F6', text: '#F1F5F9', muted: '#94A3B8' },
  },
  {
    name: 'Dracula',
    colors: { bg: '#282A36', card: '#44475A', primary: '#BD93F9', text: '#F8F8F2', muted: '#6272A4' },
  },
  {
    name: 'Nord',
    colors: { bg: '#2E3440', card: '#3B4252', primary: '#88C0D0', text: '#ECEFF4', muted: '#D8DEE9' },
  },
  {
    name: 'Solarized',
    colors: { bg: '#FDF6E3', card: '#FFFFFF', primary: '#268BD2', text: '#073642', muted: '#93A1A1' },
  },
  {
    name: 'Monokai',
    colors: { bg: '#272822', card: '#3E3D32', primary: '#F92672', text: '#F8F8F2', muted: '#75715E' },
  },
]

function ThemeCard({ theme, index }: { theme: ThemePreview; index: number }) {
  const isDark = theme.colors.bg.startsWith('#0') || theme.colors.bg.startsWith('#1') || theme.colors.bg.startsWith('#2') || theme.colors.bg.startsWith('#3')

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -4, scale: 1.02 }}
      className="flex-shrink-0 w-[180px] rounded-xl overflow-hidden border border-border/50 hover:border-border shadow-sm hover:shadow-lg transition-all cursor-pointer"
      style={{ backgroundColor: theme.colors.bg }}
    >
      {/* Mini preview */}
      <div className="p-3 space-y-2">
        {/* Header bar */}
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.colors.primary }} />
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.colors.muted, opacity: 0.5 }} />
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.colors.muted, opacity: 0.3 }} />
          </div>
        </div>

        {/* Content preview */}
        <div
          className="rounded-lg p-2 space-y-1.5"
          style={{ backgroundColor: theme.colors.card }}
        >
          <div
            className="h-2 rounded-full w-3/4"
            style={{ backgroundColor: theme.colors.text, opacity: 0.8 }}
          />
          <div
            className="h-1.5 rounded-full w-full"
            style={{ backgroundColor: theme.colors.muted, opacity: 0.4 }}
          />
          <div
            className="h-1.5 rounded-full w-2/3"
            style={{ backgroundColor: theme.colors.muted, opacity: 0.3 }}
          />
        </div>

        {/* Tag preview */}
        <div className="flex gap-1">
          <div
            className="h-4 w-10 rounded-full"
            style={{ backgroundColor: theme.colors.primary, opacity: 0.2 }}
          />
          <div
            className="h-4 w-8 rounded-full"
            style={{ backgroundColor: theme.colors.muted, opacity: 0.15 }}
          />
        </div>
      </div>

      {/* Theme name */}
      <div
        className="px-3 py-2 text-xs font-medium text-center border-t"
        style={{
          backgroundColor: theme.colors.card,
          color: theme.colors.text,
          borderColor: `${theme.colors.muted}20`,
        }}
      >
        <span className="flex items-center justify-center gap-1.5">
          {isDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
          {theme.name}
        </span>
      </div>
    </motion.div>
  )
}

export function ThemesShowcase() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} className="py-24 overflow-hidden bg-gradient-to-b from-background via-muted/10 to-background">
      <div className="container mx-auto px-4 mb-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          {/* Section label */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-pink-100 to-purple-100 dark:from-pink-900/30 dark:to-purple-900/30 text-pink-700 dark:text-pink-300 text-sm font-medium mb-6">
            <Palette className="w-4 h-4" />
            Customize
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Make it <span className="bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">yours</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose from beautiful themes or let the system match your preferences. Light, dark, or automatic.
          </p>
        </motion.div>
      </div>

      {/* Horizontal scrolling themes */}
      <div className="relative">
        {/* Left fade */}
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
        {/* Right fade */}
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

        {/* Scrolling container */}
        <div className="flex gap-4 py-4 px-8 overflow-x-auto scrollbar-hide">
          {themes.map((theme, index) => (
            <ThemeCard key={theme.name} theme={theme} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default ThemesShowcase

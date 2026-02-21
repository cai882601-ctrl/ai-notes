'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { motion, useInView } from 'framer-motion'
import Link from 'next/link'

interface FeatureItem {
  icon: string
  label: string
}

const features: FeatureItem[] = [
  { icon: 'templates', label: 'Templates' },
  { icon: 'whiteboard', label: 'Whiteboards' },
  { icon: 'ai-write', label: 'Write with AI' },
  { icon: 'publish', label: 'Publish & Share' },
]

export function FeatureSectionWrite() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} className="py-24 relative overflow-hidden bg-section-lavender paper-texture">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left side - Product Mockups */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="relative order-2 lg:order-1"
          >
            {/* Main mockup - Todo list */}
            <div className="relative z-10 bg-white rounded-xl shadow-xl p-4 max-w-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded bg-gray-100 flex items-center justify-center">
                  <span className="text-xs">📋</span>
                </div>
                <span className="text-sm font-medium">Todo</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded border-2 border-gray-300" />
                  <span className="text-sm">Perfect Bread Recipe</span>
                  <span className="text-xs px-2 py-0.5 bg-orange-100 text-orange-600 rounded">Cooking</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded border-2 border-gray-300" />
                  <span className="text-sm">Feed Starter</span>
                  <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">Inbox</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded border-2 border-gray-300" />
                  <span className="text-sm">Book Tickets to Barcelona</span>
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-600 rounded">Travel</span>
                </div>
              </div>
            </div>

            {/* Secondary mockup - Bread recipe */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="absolute -bottom-4 -right-4 bg-orange-50 rounded-xl shadow-lg p-4 w-64 z-20"
            >
              <h4 className="font-semibold text-sm mb-2">My Sourdough Bread</h4>
              <ul className="text-xs space-y-1 text-gray-600">
                <li>• 500g Bread Flour</li>
                <li>• 350g Lukewarm Water</li>
                <li>• 100g Active Sourdough Starter</li>
                <li>• 10g Of Salt</li>
              </ul>
            </motion.div>

            {/* Writing snippet */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="absolute -top-8 -left-4 bg-white rounded-lg shadow-md p-3 max-w-[200px] z-0"
            >
              <p className="text-xs text-gray-600 italic leading-relaxed">
                &quot;Bourdain&apos;s been on my mind again. Not just the food...&quot;
              </p>
            </motion.div>
          </motion.div>

          {/* Right side - Content */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="order-1 lg:order-2"
          >
            {/* Section label */}
            <span className="text-sm font-medium tracking-wide text-foreground/60 uppercase mb-4 block">
              WRITE
            </span>

            {/* Heading - Craft style */}
            <h2 className="heading-serif text-3xl md:text-4xl lg:text-5xl mb-6 leading-tight">
              From first thought
              <br />
              to final form
            </h2>

            {/* Description */}
            <p className="text-base text-muted-foreground mb-8 leading-relaxed max-w-md">
              In AI Notes, your writing moves with you — capture ideas instantly
              across all your devices, then refine them when you&apos;re ready.
              Transform quick thoughts into documents you&apos;re proud to share.
            </p>

            {/* Feature icons - simple grid */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 flex items-center justify-center">
                    <Image
                      src={`/assets/landing/icons/${feature.icon}-icon.svg`}
                      alt={feature.label}
                      width={24}
                      height={24}
                      className="dark:invert opacity-70"
                    />
                  </div>
                  <span className="text-sm">{feature.label}</span>
                </motion.div>
              ))}
            </div>

            {/* Learn more link */}
            <Link
              href="/login"
              className="inline-flex items-center text-sm font-medium text-foreground hover:underline"
            >
              Learn more
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </motion.div>
        </div>

        {/* User testimonial */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="mt-20 max-w-2xl mx-auto text-center"
        >
          <p className="heading-serif text-lg md:text-xl text-foreground/80 mb-4">
            &ldquo;Publishing directly from AI Notes just feels natural — it&apos;s where I write, so it makes sense to share from there too.&rdquo;
          </p>
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-sm font-medium text-blue-600">T</span>
            </div>
            <span className="text-sm text-muted-foreground">Tom</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default FeatureSectionWrite

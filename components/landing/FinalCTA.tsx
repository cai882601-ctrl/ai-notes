'use client'

import { useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, useInView } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/lib/store/auth-store'

export function FinalCTA() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const { isAuthenticated } = useAuthStore()

  return (
    <section ref={ref} className="py-32 relative overflow-hidden bg-section-mint paper-texture">
      {/* Arrow decoration */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={isInView ? { opacity: 0.6, x: 0 } : {}}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="absolute left-8 top-1/2 -translate-y-1/2 hidden lg:block"
      >
        <Image
          src="/assets/landing/arrow-decoration.png"
          alt=""
          width={120}
          height={120}
          className="opacity-60"
        />
      </motion.div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto"
        >
          {/* Heading - Craft style serif italic */}
          <h2 className="heading-serif text-4xl md:text-5xl lg:text-6xl mb-6 leading-tight">
            Start capturing your
            <br />
            best thinking
          </h2>

          {/* Subheading */}
          <p className="text-lg text-foreground/70 mb-10 leading-relaxed max-w-xl mx-auto">
            AI Notes is free to use. Sign up and start writing today.
          </p>

          {/* Single prominent CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Button
              asChild
              size="lg"
              className="h-14 px-10 text-base font-medium rounded-full bg-foreground text-background hover:bg-foreground/90 shadow-lg"
            >
              <Link href={isAuthenticated ? '/dashboard' : '/login'}>
                {isAuthenticated ? 'Go to Dashboard' : 'Try AI Notes Free'}
              </Link>
            </Button>
          </motion.div>

          {/* App store badges placeholder */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-8 flex items-center justify-center gap-4 text-sm text-foreground/50"
          >
            <span>Available on Web</span>
            <span>•</span>
            <span>Mac & Windows coming soon</span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

export default FinalCTA

'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SingleOrb } from '@/components/effects/GradientOrbs'
import { useAuthStore } from '@/lib/store/auth-store'

export function ColorfulCTA() {
  const { isAuthenticated } = useAuthStore()

  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      {/* Background gradient orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <SingleOrb
          color="rgba(59, 130, 246, 0.25)"
          size={400}
          blur={120}
          className="top-0 -left-20"
        />
        <SingleOrb
          color="rgba(139, 92, 246, 0.25)"
          size={350}
          blur={100}
          className="top-10 -right-20"
        />
        <SingleOrb
          color="rgba(34, 197, 94, 0.2)"
          size={300}
          blur={90}
          className="bottom-0 left-1/3"
        />
        <SingleOrb
          color="rgba(236, 72, 153, 0.2)"
          size={250}
          blur={80}
          className="-bottom-20 right-1/4"
        />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          {/* Decorative icon */}
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="mb-8 inline-flex p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 backdrop-blur-sm"
          >
            <Sparkles className="h-8 w-8 text-primary" />
          </motion.div>

          {/* Heading */}
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Ready to think
            <br />
            <span className="gradient-text-warm">differently?</span>
          </h2>

          {/* Description */}
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-xl mx-auto">
            Join the future of note-taking. Start capturing your ideas
            with AI that actually helps you remember and connect them.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAuthenticated ? (
              <Button
                asChild
                size="lg"
                className="h-14 px-10 text-lg font-medium rounded-2xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
              >
                <Link href="/dashboard">
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            ) : (
              <Button
                asChild
                size="lg"
                className="h-14 px-10 text-lg font-medium rounded-2xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
              >
                <Link href="/login">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            )}
          </div>

          {/* Trust indicator */}
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="mt-8 text-sm text-muted-foreground"
          >
            No credit card required · Free forever for personal use
          </motion.p>
        </motion.div>
      </div>
    </section>
  )
}

export default ColorfulCTA

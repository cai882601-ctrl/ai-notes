'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { motion, useInView } from 'framer-motion'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PricingPlan {
  name: string
  price: string
  period: string
  description: string
  features: string[]
  cta: string
  variant: 'light' | 'dark'
}

const plans: PricingPlan[] = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Everything you need to get started.',
    features: [
      'Up to 100 notes',
      'AI chat assistance',
      'Tags & organization',
      'Markdown editor',
      'Export to Markdown',
      'Light & dark themes',
    ],
    cta: 'Get Started Free',
    variant: 'light',
  },
  {
    name: 'Plus',
    price: '$8',
    period: 'per month',
    description: 'For power users who want more.',
    features: [
      'Unlimited notes',
      'Advanced AI features',
      'Knowledge Graph',
      'Smart Recall',
      'Semantic search',
      'Priority support',
      'All export formats',
      'API access',
    ],
    cta: 'Start Free Trial',
    variant: 'dark',
  },
]

function PricingCard({
  plan,
  index,
  isInView,
}: {
  plan: PricingPlan
  index: number
  isInView: boolean
}) {
  const isLight = plan.variant === 'light'

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.2 + index * 0.15 }}
      className={`relative rounded-2xl p-8 flex flex-col ${
        isLight
          ? 'bg-white shadow-xl border border-gray-100'
          : 'bg-gray-900 text-white shadow-2xl'
      }`}
    >
      {/* Plan name */}
      <div className="mb-6">
        <h3
          className={`text-lg font-medium mb-2 ${
            isLight ? 'text-gray-600' : 'text-gray-400'
          }`}
        >
          {plan.name}
        </h3>
        <div className="flex items-baseline gap-1">
          <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
          <span className={isLight ? 'text-gray-500' : 'text-gray-400'}>
            /{plan.period}
          </span>
        </div>
        <p
          className={`mt-3 text-sm ${
            isLight ? 'text-gray-600' : 'text-gray-400'
          }`}
        >
          {plan.description}
        </p>
      </div>

      {/* Features */}
      <ul className="space-y-3 mb-8 flex-1">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-3">
            <Check
              className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                isLight ? 'text-green-600' : 'text-green-400'
              }`}
            />
            <span className={`text-sm ${isLight ? 'text-gray-700' : 'text-gray-300'}`}>
              {feature}
            </span>
          </li>
        ))}
      </ul>

      {/* CTA Button */}
      <Button
        asChild
        size="lg"
        className={`w-full rounded-full font-medium ${
          isLight
            ? 'bg-gray-900 text-white hover:bg-gray-800'
            : 'bg-white text-gray-900 hover:bg-gray-100'
        }`}
      >
        <Link href="/login">{plan.cta}</Link>
      </Button>
    </motion.div>
  )
}

export function PricingSection() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} className="py-24 relative overflow-hidden bg-background">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          {/* Section label */}
          <span className="text-sm font-medium tracking-wide text-foreground/60 uppercase mb-4 block">
            PRICING
          </span>

          {/* Heading - Craft style */}
          <h2 className="heading-serif text-3xl md:text-4xl lg:text-5xl mb-6 leading-tight">
            Simple, transparent pricing
          </h2>

          <p className="text-base text-muted-foreground max-w-lg mx-auto">
            Start for free, upgrade when you need more. No hidden fees, cancel anytime.
          </p>
        </motion.div>

        {/* Pricing cards - side by side */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {plans.map((plan, index) => (
            <PricingCard key={plan.name} plan={plan} index={index} isInView={isInView} />
          ))}
        </div>

      </div>
    </section>
  )
}

export default PricingSection

import { Header } from '@/components/layout/Header'
import { HeroSection } from '@/components/landing/HeroSection'
import { UseCasesCarousel } from '@/components/landing/UseCasesCarousel'
import { FeatureSectionWrite } from '@/components/landing/FeatureSectionWrite'
import { FeatureSectionPlan } from '@/components/landing/FeatureSectionPlan'
import { FeatureSectionOrganize } from '@/components/landing/FeatureSectionOrganize'
import { ThemesShowcase } from '@/components/landing/ThemesShowcase'
import { PricingSection } from '@/components/landing/PricingSection'
import { FinalCTA } from '@/components/landing/FinalCTA'
import { Footer } from '@/components/landing/Footer'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header />

      {/* 1. Hero Section - Large title + Feature pills + Cloud decorations */}
      <HeroSection />

      {/* 2. Use Cases Carousel - How people use AI Notes */}
      <UseCasesCarousel />

      {/* 3. Write/Capture Feature Section - Two column layout */}
      <FeatureSectionWrite />

      {/* 4. Think/Plan Feature Section - Four column cards */}
      <FeatureSectionPlan />

      {/* 5. Organize Feature Section - Three column comparison */}
      <FeatureSectionOrganize />

      {/* 6. Themes Showcase - Horizontal scrolling */}
      <ThemesShowcase />

      {/* 7. Pricing Section - Stacked cards */}
      <PricingSection />

      {/* 8. Final CTA - Dual buttons */}
      <FinalCTA />

      {/* 9. Footer - Five column layout */}
      <Footer />
    </div>
  )
}

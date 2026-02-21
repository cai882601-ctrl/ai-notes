'use client'

import { useState, useTransition, Suspense, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Sparkles, ArrowLeft, AlertCircle } from 'lucide-react'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { signInWithOAuth, type OAuthProvider } from '@/lib/auth/actions'
const NeuralNetworkBg = dynamic(
  () => import('@/components/effects/NeuralNetworkBg').then(mod => mod.NeuralNetworkBg),
  { ssr: false }
)

// Google Icon Component
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="currentColor"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="currentColor"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="currentColor"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

// GitHub Icon Component
function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"
      />
    </svg>
  )
}

function LoginContent() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')
  const [isPending, startTransition] = useTransition()
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null)

  const handleOAuthLogin = (provider: OAuthProvider) => {
    setLoadingProvider(provider)
    startTransition(async () => {
      const result = await signInWithOAuth(provider)
      if (result?.error) {
        console.error('Login error:', result.error)
        setLoadingProvider(null)
      }
    })
  }

  return (
    <>
      {/* Error message */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error === 'auth_callback_error'
              ? 'Authentication failed. Please try again.'
              : 'An error occurred. Please try again.'}
          </AlertDescription>
        </Alert>
      )}

      {/* Google Sign In */}
      <Button
        variant="outline"
        size="lg"
        className="w-full h-12 text-base gap-3 hover:border-primary/50 hover:bg-primary/5 bg-background/50 backdrop-blur-sm"
        onClick={() => handleOAuthLogin('google')}
        disabled={isPending}
      >
        {loadingProvider === 'google' ? (
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        ) : (
          <GoogleIcon className="h-5 w-5" />
        )}
        Continue with Google
      </Button>

      {/* GitHub Sign In */}
      <Button
        variant="outline"
        size="lg"
        className="w-full h-12 text-base gap-3 hover:border-primary/50 hover:bg-primary/5 bg-background/50 backdrop-blur-sm"
        onClick={() => handleOAuthLogin('github')}
        disabled={isPending}
      >
        {loadingProvider === 'github' ? (
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        ) : (
          <GitHubIcon className="h-5 w-5" />
        )}
        Continue with GitHub
      </Button>

      {/* Info text */}
      <p className="text-sm text-muted-foreground text-center pt-4">
        Sign in with your Google or GitHub account to get started.
        We&apos;ll create your profile automatically.
      </p>

      {/* Loading state */}
      {isPending && (
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          Redirecting to sign in...
        </div>
      )}
    </>
  )
}

function LoginContentFallback() {
  return (
    <>
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-4 w-3/4 mx-auto mt-4" />
    </>
  )
}

// Neural network fallback for loading state
function NeuralNetworkFallback() {
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] to-[#0f0f0f]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,197,94,0.1)_0%,transparent_50%)]" />
    </div>
  )
}

export default function LoginPage() {
  const [showNeuralBg, setShowNeuralBg] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!isDesktop || prefersReducedMotion) return

    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => setShowNeuralBg(true))
      return () => window.cancelIdleCallback(id)
    }

    const timeout = globalThis.setTimeout(() => setShowNeuralBg(true), 500)
    return () => globalThis.clearTimeout(timeout)
  }, [])

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Neural Network Background */}
      {showNeuralBg ? (
        <Suspense fallback={<NeuralNetworkFallback />}>
          <div className="absolute inset-0 z-0">
            <NeuralNetworkBg intensity={0.6} />
          </div>
        </Suspense>
      ) : (
        <NeuralNetworkFallback />
      )}

      {/* Gradient overlay for better readability */}
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-background/30 via-background/50 to-background/80 pointer-events-none" />

      {/* Back button */}
      <div className="container mx-auto px-4 py-6 relative z-20">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button variant="ghost" asChild className="gap-2 text-gray-400 hover:text-white">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>
        </motion.div>
      </div>

      {/* Login form */}
      <div className="flex-1 flex items-center justify-center px-4 pb-16 relative z-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="w-full max-w-md border-border/50 bg-card/80 backdrop-blur-md shadow-2xl shadow-primary/10">
            <CardHeader className="text-center space-y-4">
              {/* Logo */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mx-auto flex items-center gap-2"
              >
                <div className="relative">
                  <Sparkles className="h-8 w-8 text-primary" />
                  <div className="absolute inset-0 blur-md bg-primary/30 rounded-full" />
                </div>
                <span className="text-2xl font-bold">
                  AI <span className="text-primary">Notes</span>
                </span>
              </motion.div>

              <div>
                <CardTitle className="text-2xl">Welcome back</CardTitle>
                <CardDescription className="mt-2">
                  Sign in to your account to continue
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <Suspense fallback={<LoginContentFallback />}>
                <LoginContent />
              </Suspense>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-muted-foreground relative z-20">
        <p>
          By continuing, you agree to our{' '}
          <Link href="/terms" className="text-primary hover:underline">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-primary hover:underline">
            Privacy Policy
          </Link>
        </p>
      </footer>
    </div>
  )
}

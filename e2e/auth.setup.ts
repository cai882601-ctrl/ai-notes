import { test as setup, expect } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

const authFile = 'e2e/.auth/user.json'

/**
 * Global setup for authenticated tests
 * Uses Supabase SSR cookie-based authentication
 */
setup('authenticate', async ({ page, context }) => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const testEmail = process.env.TEST_USER_EMAIL
  const testPassword = process.env.TEST_USER_PASSWORD

  // Check if test credentials are provided
  if (!testEmail || !testPassword) {
    console.log('⚠️  Test credentials not provided. Skipping auth setup.')
    console.log('   Set TEST_USER_EMAIL and TEST_USER_PASSWORD in .env.local')

    // Save empty auth state so tests can run
    await page.goto('/')
    await page.context().storageState({ path: authFile })
    return
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase configuration')
  }

  // Create Supabase client for direct auth
  const supabase = createClient(supabaseUrl, supabaseAnonKey)

  // Sign in with test user
  console.log('🔐 Signing in test user...')
  const { data, error } = await supabase.auth.signInWithPassword({
    email: testEmail,
    password: testPassword,
  })

  if (error) {
    throw new Error(`Failed to sign in test user: ${error.message}`)
  }

  if (!data.session) {
    throw new Error('No session returned after sign in')
  }

  console.log('✅ Test user authenticated successfully')

  // Extract project ref from URL (e.g., fuotitvddvcmqccclvhr from https://fuotitvddvcmqccclvhr.supabase.co)
  const projectRef = new URL(supabaseUrl).hostname.split('.')[0]

  // Supabase SSR uses cookies for auth - set them for the browser context
  // Cookie format: sb-{project-ref}-auth-token
  const authCookieName = `sb-${projectRef}-auth-token`

  // The auth token cookie value is a JSON-encoded session
  const cookieValue = JSON.stringify({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_at: data.session.expires_at,
    expires_in: data.session.expires_in,
    token_type: data.session.token_type,
    user: data.session.user,
  })

  // Set the auth cookie
  await context.addCookies([
    {
      name: authCookieName,
      value: cookieValue,
      domain: 'localhost',
      path: '/',
      httpOnly: false,
      secure: false,
      sameSite: 'Lax',
    },
  ])

  // Navigate to dashboard to verify auth works
  await page.goto('/dashboard')

  // Wait for page to settle
  await page.waitForTimeout(2000)

  // Check if we're on dashboard (not redirected to login)
  const url = page.url()
  if (url.includes('/login')) {
    console.log('❌ Auth verification failed - redirected to login')
    console.log('   Current URL:', url)
    console.log('   Trying localStorage fallback...')

    // Fallback: also set in localStorage for client-side
    await page.goto('/')
    await page.evaluate((session) => {
      const storageKey = `sb-${session.projectRef}-auth-token`
      localStorage.setItem(storageKey, JSON.stringify({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
        expires_at: session.expires_at,
        expires_in: session.expires_in,
        token_type: session.token_type,
        user: session.user,
      }))
    }, {
      projectRef,
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_at: data.session.expires_at,
      expires_in: data.session.expires_in,
      token_type: data.session.token_type,
      user: data.session.user,
    })

    // Try dashboard again
    await page.goto('/dashboard')
    await page.waitForTimeout(2000)

    const newUrl = page.url()
    if (newUrl.includes('/login')) {
      throw new Error('Auth setup failed - still redirected to login after fallback')
    }
  }

  console.log('✅ Auth state verified - saving storage state')

  // Save the authenticated state (includes cookies and localStorage)
  await page.context().storageState({ path: authFile })
})

'use client'

import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User, Session } from '@supabase/supabase-js'
import type { Profile } from '@/lib/database.types'

interface AuthState {
  user: User | null
  profile: Profile | null
  session: Session | null
  isLoading: boolean
  isAuthenticated: boolean
}

// Global cache for profile data to prevent duplicate requests
const profileCache: {
  data: Profile | null
  userId: string | null
  timestamp: number
  promise: Promise<Profile | null> | null
} = {
  data: null,
  userId: null,
  timestamp: 0,
  promise: null,
}

const CACHE_TTL = 60000 // 1 minute cache

// Helper to check if error is an AbortError (happens during React Strict Mode remounts)
function isAbortError(error: unknown): boolean {
  return error instanceof Error &&
    (error.name === 'AbortError' || error.message.includes('aborted'))
}

// Parse session from cookie as fallback when getSession() hangs
// This is needed because @supabase/ssr browser client can hang indefinitely
function parseSessionFromCookie(): { user: User; session: Session } | null {
  if (typeof document === 'undefined') return null

  try {
    // Find Supabase auth cookies (they may be chunked)
    const cookies = document.cookie.split(';')
    const authCookies: Record<string, string> = {}

    cookies.forEach(c => {
      const [key, ...vals] = c.trim().split('=')
      if (key.includes('-auth-token')) {
        authCookies[key] = vals.join('=')
      }
    })

    // Get all chunks and combine them
    const keys = Object.keys(authCookies).sort()
    if (keys.length === 0) return null

    let fullToken = ''
    keys.forEach(key => {
      fullToken += authCookies[key]
    })

    // Remove base64- prefix if present
    fullToken = fullToken.replace('base64-', '')

    // Convert URL-safe base64 to standard base64
    fullToken = fullToken.replace(/-/g, '+').replace(/_/g, '/')

    // Add padding if needed
    while (fullToken.length % 4) fullToken += '='

    const decoded = atob(fullToken)
    const sessionData = JSON.parse(decoded)

    if (!sessionData.user || !sessionData.access_token) return null

    // Check if session is expired
    if (sessionData.expires_at && Date.now() / 1000 > sessionData.expires_at) {
      return null
    }

    return {
      user: sessionData.user as User,
      session: {
        access_token: sessionData.access_token,
        refresh_token: sessionData.refresh_token,
        expires_in: sessionData.expires_in,
        expires_at: sessionData.expires_at,
        token_type: sessionData.token_type || 'bearer',
        user: sessionData.user,
      } as Session
    }
  } catch {
    return null
  }
}

// Wrapper for getSession with timeout and cookie fallback
// This is needed because @supabase/ssr browser client can hang indefinitely
async function getSessionWithTimeout(
  supabase: ReturnType<typeof createClient>,
  timeoutMs: number = 3000
): Promise<{ session: Session | null; error: Error | null }> {
  return Promise.race([
    supabase.auth.getSession().then(({ data, error }) => ({
      session: data.session,
      error: error as Error | null
    })),
    new Promise<{ session: Session | null; error: Error | null }>((resolve) => {
      setTimeout(() => {
        // Try fallback from cookie when Supabase client hangs
        const fallback = parseSessionFromCookie()
        if (fallback) {
          resolve({ session: fallback.session, error: null })
        } else {
          resolve({ session: null, error: new Error('getSession timeout') })
        }
      }, timeoutMs)
    })
  ])
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    session: null,
    isLoading: true,
    isAuthenticated: false,
  })

  // Use ref to track if component is mounted (survives strict mode remount)
  const mountedRef = useRef(true)

  // Memoize supabase client to prevent recreation on each render
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    mountedRef.current = true

    // Fetch profile with caching, error handling, and timeout
    // Uses global cache to prevent duplicate requests across component instances
    const fetchProfile = async (userId: string): Promise<Profile | null> => {
      const now = Date.now()

      // Return cached data if valid
      if (
        profileCache.userId === userId &&
        profileCache.data &&
        now - profileCache.timestamp < CACHE_TTL
      ) {
        return profileCache.data
      }

      // Return existing promise if one is in flight for same user
      if (profileCache.userId === userId && profileCache.promise) {
        return profileCache.promise
      }

      // Create new fetch promise
      profileCache.userId = userId
      profileCache.promise = (async () => {
        try {
          const result = await Promise.race([
            supabase
              .from('profiles')
              .select('*')
              .eq('id', userId)
              .maybeSingle(),
            new Promise<{ data: null; error: Error }>((resolve) => {
              setTimeout(() => {
                resolve({ data: null, error: new Error('Profile fetch timeout') })
              }, 3000)
            })
          ])

          const { data: profile, error } = result

          if (error) {
            // Silently ignore AbortError and timeout errors
            if (!isAbortError(error) && !error.message.includes('timeout')) {
              console.error('[Auth] Error fetching profile:', error.message)
            }
            profileCache.promise = null
            return null
          }

          // Update cache
          profileCache.data = profile
          profileCache.timestamp = Date.now()
          profileCache.promise = null

          return profile
        } catch (err) {
          // Silently ignore AbortError
          if (!isAbortError(err)) {
            console.error('[Auth] Exception fetching profile:', err)
          }
          profileCache.promise = null
          return null
        }
      })()

      return profileCache.promise
    }

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { session, error } = await getSessionWithTimeout(supabase)

        if (error && !isAbortError(error)) {
          // Try cookie fallback one more time
          const fallback = parseSessionFromCookie()
          if (fallback && mountedRef.current) {
            const profile = await fetchProfile(fallback.user.id)
            setState({
              user: fallback.user,
              profile,
              session: fallback.session,
              isLoading: false,
              isAuthenticated: true,
            })
            return
          }

          if (mountedRef.current) {
            setState({
              user: null,
              profile: null,
              session: null,
              isLoading: false,
              isAuthenticated: false,
            })
          }
          return
        }

        if (session?.user) {
          const profile = await fetchProfile(session.user.id)
          if (mountedRef.current) {
            setState({
              user: session.user,
              profile,
              session,
              isLoading: false,
              isAuthenticated: true,
            })
          }
        } else {
          if (mountedRef.current) {
            setState({
              user: null,
              profile: null,
              session: null,
              isLoading: false,
              isAuthenticated: false,
            })
          }
        }
      } catch (err) {
        // Silently ignore AbortError (common during React Strict Mode remounts)
        if (!isAbortError(err)) {
          console.error('[Auth] Error:', err)
        }
        if (mountedRef.current) {
          setState({
            user: null,
            profile: null,
            session: null,
            isLoading: false,
            isAuthenticated: false,
          })
        }
      }
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        // Ignore events if component unmounted
        if (!mountedRef.current) return

        if (session?.user) {
          const profile = await fetchProfile(session.user.id)
          if (mountedRef.current) {
            setState({
              user: session.user,
              profile,
              session,
              isLoading: false,
              isAuthenticated: true,
            })
          }
        } else {
          if (mountedRef.current) {
            setState({
              user: null,
              profile: null,
              session: null,
              isLoading: false,
              isAuthenticated: false,
            })
          }
        }
      }
    )

    return () => {
      mountedRef.current = false
      subscription.unsubscribe()
    }
  }, [supabase])

  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut()
    } catch (err) {
      console.error('Error signing out:', err)
    }
  }, [supabase])

  return {
    ...state,
    signOut,
  }
}

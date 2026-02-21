'use client'

import { useState, useEffect } from 'react'

/**
 * Hook to detect if the current device supports touch input.
 * Uses media query for hover capability as primary detection.
 * Returns true for touch-primary devices (phones, tablets).
 */
export function useTouchDevice(): boolean {
  const [isTouchDevice, setIsTouchDevice] = useState(false)

  useEffect(() => {
    // Check if device has coarse pointer (touch) and no hover capability
    const mediaQuery = window.matchMedia('(hover: none) and (pointer: coarse)')
    setIsTouchDevice(mediaQuery.matches)

    const handler = (e: MediaQueryListEvent) => setIsTouchDevice(e.matches)
    mediaQuery.addEventListener('change', handler)

    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  return isTouchDevice
}

/**
 * Hook to detect if viewport is mobile-sized (< 1024px).
 * Useful for responsive behavior that depends on screen size, not input type.
 */
export function useMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1023px)')
    setIsMobile(mediaQuery.matches)

    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mediaQuery.addEventListener('change', handler)

    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  return isMobile
}

// In-memory rate limiter for API routes
export function rateLimit(options: { interval: number; uniqueTokenPerInterval: number }) {
  const tokenCache = new Map<string, { count: number; timestamp: number }>()

  return {
    check: (limit: number, token: string): { success: boolean; remaining: number } => {
      const now = Date.now()
      // Clean expired entries
      for (const [key, value] of tokenCache) {
        if (now - value.timestamp > options.interval) tokenCache.delete(key)
      }
      // Prevent unbounded growth
      if (tokenCache.size > options.uniqueTokenPerInterval) tokenCache.clear()

      const tokenCount = tokenCache.get(token)
      if (!tokenCount) {
        tokenCache.set(token, { count: 1, timestamp: now })
        return { success: true, remaining: limit - 1 }
      }
      if (tokenCount.count >= limit) {
        return { success: false, remaining: 0 }
      }
      tokenCount.count++
      return { success: true, remaining: limit - tokenCount.count }
    },
  }
}

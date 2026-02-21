import { createHash } from 'crypto'

// Normalize URL: remove protocol, www, trailing slash, utm params
export function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url)
    // Remove common tracking params
    const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref', 'fbclid', 'gclid']
    trackingParams.forEach((p) => parsed.searchParams.delete(p))
    // Rebuild without protocol and www
    const host = parsed.hostname.replace(/^www\./, '')
    const path = parsed.pathname.replace(/\/$/, '') || '/'
    const search = parsed.searchParams.toString()
    return `${host}${path}${search ? '?' + search : ''}`
  } catch {
    return url
  }
}

// SHA-256 hash of normalized URL
export function hashUrl(url: string): string {
  const normalized = normalizeUrl(url)
  return createHash('sha256').update(normalized).digest('hex')
}

// Normalize title for comparison: lowercase, remove punctuation, collapse spaces
export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '') // Keep letters, numbers, spaces (unicode-aware)
    .replace(/\s+/g, ' ')
    .trim()
}

// Tokenize for Jaccard similarity (supports CJK by splitting into bigrams)
function tokenize(text: string): Set<string> {
  const normalized = normalizeTitle(text)
  const tokens = new Set<string>()

  // Split by spaces for alphabetic words
  const words = normalized.split(' ').filter(Boolean)

  for (const word of words) {
    // Check if word contains CJK characters
    if (/[\u4e00-\u9fff\u3040-\u309f\u30a0-\u30ff]/.test(word)) {
      // CJK: use character bigrams
      for (let i = 0; i < word.length - 1; i++) {
        tokens.add(word.slice(i, i + 2))
      }
      if (word.length === 1) tokens.add(word)
    } else {
      tokens.add(word)
    }
  }

  return tokens
}

// Jaccard similarity between two token sets
function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1
  if (a.size === 0 || b.size === 0) return 0

  let intersection = 0
  for (const token of a) {
    if (b.has(token)) intersection++
  }

  const union = a.size + b.size - intersection
  return union === 0 ? 0 : intersection / union
}

// Check if two titles are similar (threshold: 0.85)
export function isTitleSimilar(titleA: string, titleB: string, threshold = 0.85): boolean {
  const tokensA = tokenize(titleA)
  const tokensB = tokenize(titleB)
  return jaccardSimilarity(tokensA, tokensB) >= threshold
}

export interface DedupResult {
  isDuplicate: boolean
  duplicateOf?: string // ID of the original item
  method?: 'url_hash' | 'title_similarity'
}

// Check item against existing items for duplicates
export function checkDuplicate(
  urlHash: string,
  normalizedTitle: string,
  existingItems: Array<{ id: string; url_hash: string; title_normalized: string | null }>
): DedupResult {
  // 1. Exact URL match
  const urlMatch = existingItems.find((item) => item.url_hash === urlHash)
  if (urlMatch) {
    return { isDuplicate: true, duplicateOf: urlMatch.id, method: 'url_hash' }
  }

  // 2. Title similarity
  for (const item of existingItems) {
    if (item.title_normalized && isTitleSimilar(normalizedTitle, item.title_normalized)) {
      return { isDuplicate: true, duplicateOf: item.id, method: 'title_similarity' }
    }
  }

  return { isDuplicate: false }
}

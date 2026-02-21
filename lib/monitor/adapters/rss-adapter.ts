import { BaseAdapter } from './base-adapter'
import type { AdapterConfig, CollectionResult, CollectedItem } from './types'

// Minimal RSS/Atom XML parser (no external dependency)
function extractItems(xml: string): Array<{
  title: string
  link: string
  description: string
  pubDate: string
  source: string
}> {
  const items: Array<{
    title: string
    link: string
    description: string
    pubDate: string
    source: string
  }> = []

  // Extract feed title for source_name
  const feedTitleMatch = xml.match(/<channel>[\s\S]*?<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/)
    || xml.match(/<feed[\s\S]*?<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/)
  const feedTitle = feedTitleMatch?.[1]?.trim() || 'RSS Feed'

  // RSS 2.0 items
  const rssItemRegex = /<item>([\s\S]*?)<\/item>/gi
  let match: RegExpExecArray | null

  while ((match = rssItemRegex.exec(xml)) !== null) {
    const itemXml = match[1]
    items.push({
      title: extractTag(itemXml, 'title'),
      link: extractTag(itemXml, 'link') || extractAttr(itemXml, 'link', 'href'),
      description: extractTag(itemXml, 'description') || extractTag(itemXml, 'content:encoded'),
      pubDate: extractTag(itemXml, 'pubDate') || extractTag(itemXml, 'dc:date'),
      source: feedTitle,
    })
  }

  // Atom entries (if no RSS items found)
  if (items.length === 0) {
    const atomEntryRegex = /<entry>([\s\S]*?)<\/entry>/gi
    while ((match = atomEntryRegex.exec(xml)) !== null) {
      const entryXml = match[1]
      items.push({
        title: extractTag(entryXml, 'title'),
        link: extractAttr(entryXml, 'link', 'href') || extractTag(entryXml, 'link'),
        description: extractTag(entryXml, 'summary') || extractTag(entryXml, 'content'),
        pubDate: extractTag(entryXml, 'published') || extractTag(entryXml, 'updated'),
        source: feedTitle,
      })
    }
  }

  return items
}

// Extract text content from an XML tag (handles CDATA)
function extractTag(xml: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tagName}>`, 'i')
  const match = xml.match(regex)
  if (!match) return ''
  return match[1]
    .replace(/<[^>]+>/g, '') // Strip HTML tags from description
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .trim()
}

// Extract an attribute value from an XML tag
function extractAttr(xml: string, tagName: string, attrName: string): string {
  const regex = new RegExp(`<${tagName}[^>]*${attrName}=["']([^"']*)["'][^>]*/?>`, 'i')
  const match = xml.match(regex)
  return match?.[1] || ''
}

// Extract image URL from content/description
function extractImage(html: string): string | null {
  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i)
  return imgMatch?.[1] || null
}

// SSRF protection: validate URLs before fetching
function validateUrl(url: string): void {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    throw new Error(`Invalid URL: ${url}`)
  }

  if (parsed.protocol !== 'https:') {
    throw new Error(`Only HTTPS URLs are allowed: ${url}`)
  }

  const hostname = parsed.hostname.toLowerCase()
  const blockedPatterns = [
    'localhost',
    '127.0.0.1',
    '0.0.0.0',
    '[::1]',
  ]

  if (blockedPatterns.includes(hostname)) {
    throw new Error(`Blocked hostname: ${hostname}`)
  }

  // Block private IP ranges
  const ipMatch = hostname.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/)
  if (ipMatch) {
    const [, a, b] = ipMatch.map(Number)
    if (
      a === 10 ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 169 && b === 254)
    ) {
      throw new Error(`Blocked private IP: ${hostname}`)
    }
  }
}

export class RssAdapter extends BaseAdapter {
  name = 'RSS Feed'
  type = 'rss' as const

  async collect(keyword: string, config?: AdapterConfig): Promise<CollectionResult> {
    // RSS adapter uses source_config.rss_urls as feed URLs
    // keyword is used to filter results if provided
    const feedUrls: string[] = (config?.rss_urls as string[]) || []
    const maxResults = config?.maxResults || 20

    if (feedUrls.length === 0) {
      return { items: [], error: 'No RSS feed URLs configured. Add feed URLs in source_config.rss_urls.' }
    }

    const allItems: CollectedItem[] = []

    for (const feedUrl of feedUrls) {
      try {
        validateUrl(feedUrl)

        const response = await fetch(feedUrl, {
          headers: { 'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
          signal: AbortSignal.timeout(10000),
        })

        if (!response.ok) {
          console.error(`[RssAdapter] Feed ${feedUrl} returned ${response.status}`)
          continue
        }

        const xml = await response.text()
        const rawItems = extractItems(xml)

        for (const raw of rawItems) {
          if (!raw.title || !raw.link) continue

          // Filter by keyword if provided
          const keywordLower = keyword.toLowerCase()
          const matchesKeyword = !keyword
            || raw.title.toLowerCase().includes(keywordLower)
            || raw.description.toLowerCase().includes(keywordLower)

          if (!matchesKeyword) continue

          // Parse published date
          let publishedAt: string | undefined
          if (raw.pubDate) {
            try {
              publishedAt = new Date(raw.pubDate).toISOString()
            } catch {
              publishedAt = undefined
            }
          }

          allItems.push({
            title: raw.title,
            url: raw.link,
            source_name: raw.source,
            source_type: 'rss',
            summary: raw.description.slice(0, 500) || undefined,
            image_url: extractImage(raw.description) || undefined,
            published_at: publishedAt,
          })
        }
      } catch (err) {
        console.error(`[RssAdapter] Error fetching ${feedUrl}:`, err)
        continue
      }
    }

    // Sort by published date (newest first) and limit
    allItems.sort((a, b) => {
      if (!a.published_at) return 1
      if (!b.published_at) return -1
      return new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    })

    return { items: allItems.slice(0, maxResults) }
  }
}

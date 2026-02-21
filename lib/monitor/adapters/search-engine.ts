import { BaseAdapter } from './base-adapter'
import type { AdapterConfig, CollectionResult, CollectedItem } from './types'

export class SearchEngineAdapter extends BaseAdapter {
  name = 'Google Custom Search'
  type = 'search_engine' as const

  async collect(keyword: string, config?: AdapterConfig): Promise<CollectionResult> {
    const apiKey = config?.apiKey || process.env.SEARCH_API_KEY
    const maxResults = config?.maxResults || 10

    if (!apiKey) {
      return { items: [], error: 'SEARCH_API_KEY not configured' }
    }

    try {
      // Google Custom Search JSON API
      const cx = process.env.SEARCH_ENGINE_ID || ''
      const url = new URL('https://www.googleapis.com/customsearch/v1')
      url.searchParams.set('key', apiKey)
      url.searchParams.set('cx', cx)
      url.searchParams.set('q', keyword)
      url.searchParams.set('num', String(Math.min(maxResults, 10)))
      url.searchParams.set('sort', 'date')

      if (config?.language) {
        url.searchParams.set('lr', `lang_${config.language}`)
      }

      const response = await fetch(url.toString(), {
        headers: { 'Accept': 'application/json' },
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('[SearchEngineAdapter] API error:', errorText)
        return { items: [], error: `Search API returned ${response.status}` }
      }

      const data = await response.json()
      const items: CollectedItem[] = (data.items || []).map((item: {
        title?: string
        link?: string
        displayLink?: string
        snippet?: string
        pagemap?: { cse_image?: { src?: string }[] }
      }) => ({
        title: item.title || '',
        url: item.link || '',
        source_name: item.displayLink || 'Google Search',
        source_type: 'search_engine' as const,
        summary: item.snippet || '',
        image_url: item.pagemap?.cse_image?.[0]?.src || null,
        published_at: null,
      }))

      return { items }
    } catch (err) {
      console.error('[SearchEngineAdapter] Exception:', err)
      return { items: [], error: (err as Error).message }
    }
  }
}

import { BaseAdapter } from './base-adapter'
import type { AdapterConfig, CollectionResult, CollectedItem } from './types'

export class SocialAdapter extends BaseAdapter {
  name = 'Social Media'
  type = 'social' as const

  async collect(keyword: string, config?: AdapterConfig): Promise<CollectionResult> {
    // Twitter/X API v2 - Recent Search
    const bearerToken = config?.apiKey || process.env.SOCIAL_API_BEARER_TOKEN

    if (!bearerToken) {
      return { items: [], error: 'SOCIAL_API_BEARER_TOKEN not configured' }
    }

    const maxResults = Math.min(config?.maxResults || 10, 100)

    try {
      const url = new URL('https://api.twitter.com/2/tweets/search/recent')
      url.searchParams.set('query', `${keyword} -is:retweet lang:en`)
      url.searchParams.set('max_results', String(Math.max(maxResults, 10)))
      url.searchParams.set('tweet.fields', 'created_at,author_id,text,entities')
      url.searchParams.set('expansions', 'author_id')
      url.searchParams.set('user.fields', 'name,username')

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${bearerToken}`,
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(15000),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('[SocialAdapter] Twitter API error:', errorText)
        return { items: [], error: `Twitter API returned ${response.status}` }
      }

      const data = await response.json()
      const tweets = data.data || []
      const users: Record<string, { name: string; username: string }> = {}

      // Build user lookup map
      if (data.includes?.users) {
        for (const user of data.includes.users) {
          users[user.id] = { name: user.name, username: user.username }
        }
      }

      const items: CollectedItem[] = tweets.map((tweet: {
        id: string
        text: string
        created_at?: string
        author_id?: string
        entities?: { urls?: { expanded_url?: string; display_url?: string }[] }
      }) => {
        const author = tweet.author_id ? users[tweet.author_id] : null
        const username = author?.username || 'unknown'
        const displayName = author?.name || username

        // Extract first URL from tweet if available
        const tweetUrl = `https://twitter.com/${username}/status/${tweet.id}`
        const externalUrl = tweet.entities?.urls?.[0]?.expanded_url

        return {
          title: `${displayName}: ${tweet.text.slice(0, 120)}${tweet.text.length > 120 ? '...' : ''}`,
          url: externalUrl || tweetUrl,
          source_name: `@${username}`,
          source_type: 'social' as const,
          summary: tweet.text,
          image_url: undefined,
          published_at: tweet.created_at || undefined,
        }
      })

      return { items }
    } catch (err) {
      console.error('[SocialAdapter] Exception:', err)
      return { items: [], error: (err as Error).message }
    }
  }
}

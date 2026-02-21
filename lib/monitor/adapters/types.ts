export interface CollectedItem {
  title: string
  url: string
  source_name: string
  source_type: 'search_engine' | 'rss' | 'social'
  summary?: string
  image_url?: string
  published_at?: string
}

export interface AdapterConfig {
  apiKey?: string
  maxResults?: number
  language?: string
  region?: string
  [key: string]: unknown
}

export interface CollectionResult {
  items: CollectedItem[]
  error?: string
}

export interface MonitorAdapter {
  name: string
  type: 'search_engine' | 'rss' | 'social'
  collect(keyword: string, config?: AdapterConfig): Promise<CollectionResult>
}

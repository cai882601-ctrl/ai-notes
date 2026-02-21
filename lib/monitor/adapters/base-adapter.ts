import type { MonitorAdapter, AdapterConfig, CollectionResult } from './types'

export abstract class BaseAdapter implements MonitorAdapter {
  abstract name: string
  abstract type: 'search_engine' | 'rss' | 'social'

  abstract collect(keyword: string, config?: AdapterConfig): Promise<CollectionResult>

  protected buildSearchUrl(keyword: string, _config?: AdapterConfig): string {
    return keyword
  }
}

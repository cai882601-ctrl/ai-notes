import type { MonitorAdapter } from './types'
import { SearchEngineAdapter } from './search-engine'
import { RssAdapter } from './rss-adapter'
import { SocialAdapter } from './social-adapter'

const adapterRegistry: Record<string, MonitorAdapter> = {
  search_engine: new SearchEngineAdapter(),
  rss: new RssAdapter(),
  social: new SocialAdapter(),
}

export function getAdapter(type: string): MonitorAdapter | undefined {
  return adapterRegistry[type]
}

export function getAvailableAdapters(): string[] {
  return Object.keys(adapterRegistry)
}

export type { MonitorAdapter, CollectedItem, AdapterConfig, CollectionResult } from './types'

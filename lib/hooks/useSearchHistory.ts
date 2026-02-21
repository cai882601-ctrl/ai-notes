'use client'

import { useState, useCallback } from 'react'

const STORAGE_KEY = 'ai-notes-search-history'
const MAX_HISTORY = 10

export interface SearchHistoryItem {
  query: string
  timestamp: number
}

export function useSearchHistory() {
  const [history, setHistory] = useState<SearchHistoryItem[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        return JSON.parse(stored) as SearchHistoryItem[]
      }
    } catch (error) {
      console.error('Failed to load search history:', error)
    }
    return []
  })

  // Save history to localStorage
  const saveHistory = useCallback((newHistory: SearchHistoryItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory))
    } catch (error) {
      console.error('Failed to save search history:', error)
    }
  }, [])

  // Add a search query to history
  const addToHistory = useCallback((query: string) => {
    if (!query.trim()) return

    setHistory((prev) => {
      // Remove duplicate if exists
      const filtered = prev.filter(
        (item) => item.query.toLowerCase() !== query.toLowerCase()
      )

      // Add new item at the beginning
      const newHistory = [
        { query: query.trim(), timestamp: Date.now() },
        ...filtered
      ].slice(0, MAX_HISTORY)

      saveHistory(newHistory)
      return newHistory
    })
  }, [saveHistory])

  // Remove a specific item from history
  const removeFromHistory = useCallback((query: string) => {
    setHistory((prev) => {
      const newHistory = prev.filter(
        (item) => item.query.toLowerCase() !== query.toLowerCase()
      )
      saveHistory(newHistory)
      return newHistory
    })
  }, [saveHistory])

  // Clear all history
  const clearHistory = useCallback(() => {
    setHistory([])
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.error('Failed to clear search history:', error)
    }
  }, [])

  return {
    history,
    addToHistory,
    removeFromHistory,
    clearHistory
  }
}

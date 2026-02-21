'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface SearchResult {
  id: string
  text: string
  context: string
  position: number
}

interface DocumentSearchProps {
  content: string
  className?: string
}

/**
 * Extract text content and search within it
 */
function searchInContent(html: string, query: string): SearchResult[] {
  if (!html || !query || query.length < 2 || typeof window === 'undefined') {
    return []
  }

  const results: SearchResult[] = []
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  const textContent = doc.body.textContent || ''

  const lowerQuery = query.toLowerCase()
  const lowerContent = textContent.toLowerCase()

  let position = 0
  let index = lowerContent.indexOf(lowerQuery, position)
  let resultId = 0

  while (index !== -1 && results.length < 20) {
    // Extract context around the match (50 chars before and after)
    const contextStart = Math.max(0, index - 50)
    const contextEnd = Math.min(textContent.length, index + query.length + 50)
    let context = textContent.substring(contextStart, contextEnd)

    // Add ellipsis if truncated
    if (contextStart > 0) context = '...' + context
    if (contextEnd < textContent.length) context = context + '...'

    results.push({
      id: `result-${resultId++}`,
      text: textContent.substring(index, index + query.length),
      context,
      position: index,
    })

    position = index + 1
    index = lowerContent.indexOf(lowerQuery, position)
  }

  return results
}

/**
 * Highlight search matches in editor
 */
function highlightInEditor(query: string): void {
  if (!query || typeof window === 'undefined') return

  // Use browser's built-in find (Ctrl+F equivalent)
  // This is a simple approach - for more advanced highlighting,
  // you'd need to integrate with the Tiptap editor directly
  const selection = window.getSelection()
  if (selection) {
    selection.removeAllRanges()
  }

  // Find and highlight using the Find API if available
  if ('find' in window) {
    (window as Window & { find: (query: string) => boolean }).find(query)
  }
}

/**
 * DocumentSearch - Search within document content
 *
 * Features:
 * - Real-time search as you type
 * - Shows matching results with context
 * - Click to navigate to match
 */
export function DocumentSearch({ content, className }: DocumentSearchProps) {
  const [query, setQuery] = useState('')
  const [activeResultIndex, setActiveResultIndex] = useState<number | null>(null)

  const results = useMemo(() => searchInContent(content, query), [content, query])

  const handleResultClick = useCallback((result: SearchResult, index: number) => {
    setActiveResultIndex(index)
    highlightInEditor(result.text)

    // Try to scroll to the match in the editor
    const editor = document.querySelector('.ProseMirror')
    if (editor) {
      const walker = document.createTreeWalker(
        editor,
        NodeFilter.SHOW_TEXT,
        null
      )

      let node
      while ((node = walker.nextNode())) {
        const text = node.textContent || ''
        const matchIndex = text.toLowerCase().indexOf(query.toLowerCase())
        if (matchIndex !== -1) {
          const range = document.createRange()
          range.setStart(node, matchIndex)
          range.setEnd(node, matchIndex + query.length)

          const selection = window.getSelection()
          if (selection) {
            selection.removeAllRanges()
            selection.addRange(range)
          }

          // Scroll the element into view
          const element = node.parentElement
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
          break
        }
      }
    }
  }, [query])

  const clearSearch = useCallback(() => {
    setQuery('')
    setActiveResultIndex(null)
  }, [])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (results.length === 0) return

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveResultIndex(prev =>
          prev === null ? 0 : Math.min(prev + 1, results.length - 1)
        )
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveResultIndex(prev =>
          prev === null ? results.length - 1 : Math.max(prev - 1, 0)
        )
      } else if (e.key === 'Enter' && activeResultIndex !== null) {
        handleResultClick(results[activeResultIndex], activeResultIndex)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [results, activeResultIndex, handleResultClick])

  return (
    <div className={className}>
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-3">
        <Search className="h-4 w-4" />
        <span>Search</span>
      </div>

      {/* Search input */}
      <div className="relative mb-3">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search in document..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9 pr-8 h-9 text-sm"
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Results */}
      {query.length >= 2 && (
        <div className="space-y-1">
          {results.length === 0 ? (
            <p className="text-xs text-muted-foreground italic py-2">
              No matches found
            </p>
          ) : (
            <>
              <p className="text-xs text-muted-foreground mb-2">
                {results.length} match{results.length !== 1 ? 'es' : ''} found
              </p>
              <div className="max-h-[300px] overflow-y-auto space-y-1">
                {results.map((result, index) => (
                  <button
                    key={result.id}
                    onClick={() => handleResultClick(result, index)}
                    className={cn(
                      'w-full text-left p-2 rounded-md text-sm',
                      'transition-colors duration-150',
                      'hover:bg-muted',
                      activeResultIndex === index && 'bg-primary/10'
                    )}
                  >
                    <span className="text-xs text-muted-foreground line-clamp-2">
                      {result.context.split(new RegExp(`(${query})`, 'gi')).map((part, i) =>
                        part.toLowerCase() === query.toLowerCase() ? (
                          <mark key={i} className="bg-primary/30 text-foreground rounded px-0.5">
                            {part}
                          </mark>
                        ) : (
                          part
                        )
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {query.length > 0 && query.length < 2 && (
        <p className="text-xs text-muted-foreground italic">
          Type at least 2 characters to search
        </p>
      )}
    </div>
  )
}

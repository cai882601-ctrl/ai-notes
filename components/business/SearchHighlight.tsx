'use client'

import { useMemo } from 'react'

interface SearchHighlightProps {
  text: string
  query: string
  className?: string
  highlightClassName?: string
  maxLength?: number
}

/**
 * Highlights search query matches in text
 * Escapes special regex characters for safety
 */
export function SearchHighlight({
  text,
  query,
  className = '',
  highlightClassName = 'bg-yellow-200 dark:bg-yellow-800 text-foreground rounded px-0.5',
  maxLength = 200
}: SearchHighlightProps) {
  const highlighted = useMemo(() => {
    if (!query.trim()) {
      // No query, just truncate
      const truncated = text.length > maxLength
        ? text.slice(0, maxLength) + '...'
        : text
      return [{ text: truncated, isMatch: false }]
    }

    // Escape special regex characters
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`(${escapedQuery})`, 'gi')

    // Find first match position to show context
    const lowerText = text.toLowerCase()
    const lowerQuery = query.toLowerCase()
    const firstMatchIndex = lowerText.indexOf(lowerQuery)

    let displayText = text
    let offset = 0

    // If text is long and match is not at start, show context around match
    if (text.length > maxLength && firstMatchIndex > 50) {
      const start = Math.max(0, firstMatchIndex - 30)
      const end = Math.min(text.length, start + maxLength)
      displayText = (start > 0 ? '...' : '') + text.slice(start, end) + (end < text.length ? '...' : '')
      offset = start > 0 ? 3 : 0 // Account for '...' prefix
    } else if (text.length > maxLength) {
      displayText = text.slice(0, maxLength) + '...'
    }

    // Split by matches
    const parts = displayText.split(regex)

    return parts.map((part, index) => ({
      text: part,
      isMatch: regex.test(part)
    })).filter(part => part.text)
  }, [text, query, maxLength])

  return (
    <span className={className}>
      {highlighted.map((part, index) =>
        part.isMatch ? (
          <mark key={index} className={highlightClassName}>
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        )
      )}
    </span>
  )
}

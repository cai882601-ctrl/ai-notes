'use client'

import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import { extractHeadings, scrollToHeading, type Heading } from '@/lib/editor/extract-headings'
import { List } from 'lucide-react'

interface TableOfContentsProps {
  content: string
  className?: string
}

/**
 * TableOfContents - Extracts and displays document headings
 *
 * Features:
 * - Automatically extracts H1/H2/H3 from content
 * - Hierarchical indentation by heading level
 * - Click to smooth scroll to heading
 * - Highlight effect on target heading
 */
export function TableOfContents({ content, className }: TableOfContentsProps) {
  const headings = useMemo(() => extractHeadings(content), [content])

  if (headings.length === 0) {
    return (
      <div className={cn('text-sm text-muted-foreground', className)}>
        <div className="flex items-center gap-2 mb-3">
          <List className="h-4 w-4" />
          <span className="font-medium">Table of Contents</span>
        </div>
        <p className="text-xs italic pl-6">
          Add headings to your document to see the table of contents.
        </p>
      </div>
    )
  }

  return (
    <div className={className}>
      <div className="flex items-center gap-2 mb-3 text-sm font-medium text-muted-foreground">
        <List className="h-4 w-4" />
        <span>Table of Contents</span>
      </div>

      <nav className="space-y-0.5">
        {headings.map((heading, index) => (
          <TableOfContentsItem
            key={`${heading.id}-${index}`}
            heading={heading}
          />
        ))}
      </nav>
    </div>
  )
}

interface TableOfContentsItemProps {
  heading: Heading
}

function TableOfContentsItem({ heading }: TableOfContentsItemProps) {
  const handleClick = () => {
    scrollToHeading(heading.id)
  }

  return (
    <button
      onClick={handleClick}
      className={cn(
        'toc-item w-full text-left text-sm truncate',
        `toc-level-${heading.level}`
      )}
      title={heading.text}
    >
      {heading.text}
    </button>
  )
}

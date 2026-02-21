'use client'

import { useMemo } from 'react'
import { Paperclip, Image, Link2, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Attachment {
  id: string
  type: 'image' | 'link'
  url: string
  title: string
}

interface DocumentAttachmentsProps {
  content: string
  className?: string
}

/**
 * Extract images and links from HTML content
 */
function extractAttachments(html: string): Attachment[] {
  if (!html || typeof window === 'undefined') {
    return []
  }

  const attachments: Attachment[] = []
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  const seen = new Set<string>()

  // Extract images
  const images = doc.querySelectorAll('img')
  images.forEach((img, index) => {
    const src = img.getAttribute('src')
    if (src && !seen.has(src)) {
      seen.add(src)
      attachments.push({
        id: `img-${index}`,
        type: 'image',
        url: src,
        title: img.getAttribute('alt') || img.getAttribute('title') || getFileName(src),
      })
    }
  })

  // Extract links
  const links = doc.querySelectorAll('a[href]')
  links.forEach((link, index) => {
    const href = link.getAttribute('href')
    if (href && !href.startsWith('#') && !seen.has(href)) {
      seen.add(href)
      attachments.push({
        id: `link-${index}`,
        type: 'link',
        url: href,
        title: link.textContent?.trim() || getHostname(href),
      })
    }
  })

  return attachments
}

/**
 * Get filename from URL
 */
function getFileName(url: string): string {
  try {
    const pathname = new URL(url).pathname
    const parts = pathname.split('/')
    return parts[parts.length - 1] || 'Image'
  } catch {
    return 'Image'
  }
}

/**
 * Get hostname from URL
 */
function getHostname(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url.substring(0, 30)
  }
}

/**
 * DocumentAttachments - Display images and links from document
 *
 * Features:
 * - Extracts images and links from HTML
 * - Thumbnail preview for images
 * - Clickable links
 */
export function DocumentAttachments({ content, className }: DocumentAttachmentsProps) {
  const attachments = useMemo(() => extractAttachments(content), [content])
  const images = attachments.filter(a => a.type === 'image')
  const links = attachments.filter(a => a.type === 'link')

  if (attachments.length === 0) {
    return (
      <div className={cn('text-sm text-muted-foreground', className)}>
        <div className="flex items-center gap-2 mb-3">
          <Paperclip className="h-4 w-4" />
          <span className="font-medium">Attachments</span>
        </div>
        <p className="text-xs italic pl-6">
          No attachments found. Add images or links to your document.
        </p>
      </div>
    )
  }

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Paperclip className="h-4 w-4" />
          <span>Attachments</span>
        </div>
        <span className="text-xs text-muted-foreground">
          {attachments.length}
        </span>
      </div>

      {/* Images section */}
      {images.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
            <Image className="h-3 w-3" />
            <span>Images ({images.length})</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {images.slice(0, 6).map((img) => (
              <a
                key={img.id}
                href={img.url}
                target="_blank"
                rel="noopener noreferrer"
                className="aspect-square rounded-md overflow-hidden bg-muted hover:opacity-80 transition-opacity"
                title={img.title}
              >
                <img
                  src={img.url}
                  alt={img.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </a>
            ))}
          </div>
          {images.length > 6 && (
            <p className="text-xs text-muted-foreground mt-1.5 text-center">
              +{images.length - 6} more
            </p>
          )}
        </div>
      )}

      {/* Links section */}
      {links.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
            <Link2 className="h-3 w-3" />
            <span>Links ({links.length})</span>
          </div>
          <div className="space-y-1">
            {links.slice(0, 5).map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'flex items-center gap-2 py-1.5 px-2 rounded-md text-sm',
                  'hover:bg-muted transition-colors',
                  'group'
                )}
              >
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="flex-1 truncate text-foreground group-hover:text-primary">
                  {link.title}
                </span>
              </a>
            ))}
          </div>
          {links.length > 5 && (
            <p className="text-xs text-muted-foreground mt-1.5 text-center">
              +{links.length - 5} more
            </p>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Get the count of attachments for badge display
 */
export function getAttachmentCount(content: string): number {
  if (!content || typeof window === 'undefined') return 0
  return extractAttachments(content).length
}

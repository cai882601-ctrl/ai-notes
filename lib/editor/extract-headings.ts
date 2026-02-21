/**
 * Extract headings from HTML content for Table of Contents
 */

export interface Heading {
  id: string
  text: string
  level: 1 | 2 | 3
}

/**
 * Extract H1, H2, H3 headings from HTML string
 * Generates unique IDs for each heading for scroll targeting
 */
export function extractHeadings(html: string): Heading[] {
  if (!html || typeof window === 'undefined') {
    return []
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  const headingElements = doc.querySelectorAll('h1, h2, h3')

  const headings: Heading[] = []
  const idCounts = new Map<string, number>()

  headingElements.forEach((el) => {
    const text = el.textContent?.trim() || ''
    if (!text) return

    // Generate a slug from the text
    const baseId = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 50)

    // Handle duplicate IDs
    const count = idCounts.get(baseId) || 0
    idCounts.set(baseId, count + 1)
    const id = count > 0 ? `${baseId}-${count}` : baseId

    const tagName = el.tagName.toLowerCase()
    const level = tagName === 'h1' ? 1 : tagName === 'h2' ? 2 : 3

    headings.push({ id, text, level })
  })

  return headings
}

/**
 * Scroll to a heading by ID with smooth animation
 * Adds the ID to the actual heading element in the editor
 */
export function scrollToHeading(headingId: string, editorContainer?: HTMLElement): void {
  const container = editorContainer || document.querySelector('.ProseMirror')
  if (!container) return

  // Find the heading by text content matching
  const headings = container.querySelectorAll('h1, h2, h3')

  for (const heading of headings) {
    const text = heading.textContent?.trim() || ''
    const slug = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 50)

    // Check if this heading matches (handle duplicates by checking base slug)
    if (headingId === slug || headingId.startsWith(slug + '-')) {
      // Set the ID on the element for future reference
      heading.id = headingId

      // Scroll into view with offset for fixed header
      const headerOffset = 120 // Account for sticky header
      const elementPosition = heading.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      })

      // Brief highlight effect
      heading.classList.add('toc-highlight')
      setTimeout(() => {
        heading.classList.remove('toc-highlight')
      }, 1500)

      break
    }
  }
}

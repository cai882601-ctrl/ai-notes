import JSZip from 'jszip'
import type { Note, Tag } from '@/lib/database.types'

export interface NoteWithTags extends Note {
  tags?: Tag[]
}

export interface ExportOptions {
  includeFrontMatter?: boolean
  includeMetadata?: boolean
}

/**
 * Generate YAML front matter for a note
 */
function generateFrontMatter(note: NoteWithTags): string {
  const lines = ['---']

  lines.push(`title: "${(note.title || 'Untitled').replace(/"/g, '\\"')}"`)

  if (note.tags && note.tags.length > 0) {
    lines.push(`tags: [${note.tags.map(t => `"${t.name}"`).join(', ')}]`)
  }

  if (note.created_at) {
    lines.push(`created: ${new Date(note.created_at).toISOString()}`)
  }

  if (note.updated_at) {
    lines.push(`updated: ${new Date(note.updated_at).toISOString()}`)
  }

  lines.push('---')
  lines.push('')

  return lines.join('\n')
}

/**
 * Convert a note to Markdown content
 */
export function noteToMarkdown(
  note: NoteWithTags,
  options: ExportOptions = {}
): string {
  const { includeFrontMatter = true } = options

  let content = ''

  if (includeFrontMatter) {
    content += generateFrontMatter(note)
  }

  // Add title as H1 if not already in content
  const contentStr = note.content || ''
  if (!contentStr.trim().startsWith('# ')) {
    content += `# ${note.title || 'Untitled'}\n\n`
  }

  content += contentStr

  return content
}

/**
 * Generate a safe filename from a title
 */
export function sanitizeFilename(title: string): string {
  return (title || 'untitled')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/gi, '-') // Allow Chinese characters
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'untitled'
}

/**
 * Export a single note as Markdown file
 */
export function exportSingleNote(
  note: NoteWithTags,
  options: ExportOptions = {}
): void {
  const content = noteToMarkdown(note, options)
  const filename = `${sanitizeFilename(note.title)}.md`

  downloadFile(content, filename, 'text/markdown')
}

/**
 * Export multiple notes as a ZIP file
 */
export async function exportNotesAsZip(
  notes: NoteWithTags[],
  options: ExportOptions = {}
): Promise<void> {
  const zip = new JSZip()

  // Track filenames to avoid duplicates
  const usedFilenames = new Set<string>()

  for (const note of notes) {
    const filename = sanitizeFilename(note.title)

    // Handle duplicate filenames
    let counter = 1
    let finalFilename = filename
    while (usedFilenames.has(finalFilename)) {
      finalFilename = `${filename}-${counter}`
      counter++
    }
    usedFilenames.add(finalFilename)

    const content = noteToMarkdown(note, options)
    zip.file(`${finalFilename}.md`, content)
  }

  const blob = await zip.generateAsync({ type: 'blob' })
  const date = new Date().toISOString().split('T')[0]
  downloadFile(blob, `ai-notes-export-${date}.zip`, 'application/zip')
}

/**
 * Download a file in the browser
 */
function downloadFile(
  content: string | Blob,
  filename: string,
  mimeType: string
): void {
  const blob = content instanceof Blob
    ? content
    : new Blob([content], { type: mimeType })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Parse YAML front matter from Markdown content
 */
export function parseFrontMatter(content: string): {
  frontMatter: Record<string, unknown>
  body: string
} {
  const frontMatterRegex = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/
  const match = content.match(frontMatterRegex)

  if (!match) {
    return { frontMatter: {}, body: content }
  }

  const [, yamlContent, body] = match
  const frontMatter: Record<string, unknown> = {}

  // Simple YAML parsing (handles basic key: value pairs)
  yamlContent.split('\n').forEach(line => {
    const colonIndex = line.indexOf(':')
    if (colonIndex === -1) return

    const key = line.slice(0, colonIndex).trim()
    let value: unknown = line.slice(colonIndex + 1).trim()

    // Handle quoted strings
    if (typeof value === 'string' && value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1).replace(/\\"/g, '"')
    }

    // Handle arrays [item1, item2]
    if (typeof value === 'string' && value.startsWith('[') && value.endsWith(']')) {
      value = value.slice(1, -1).split(',').map(item => {
        item = item.trim()
        if (item.startsWith('"') && item.endsWith('"')) {
          return item.slice(1, -1)
        }
        return item
      })
    }

    frontMatter[key] = value
  })

  return { frontMatter, body }
}

/**
 * Parse a Markdown file and extract note data
 */
export function parseMarkdownFile(content: string): {
  title: string
  content: string
  tags: string[]
} {
  const { frontMatter, body } = parseFrontMatter(content)

  // Extract title from front matter or first H1
  let title = frontMatter.title as string || ''
  let noteContent = body

  if (!title) {
    // Try to extract from first H1
    const h1Match = body.match(/^#\s+(.+)$/m)
    if (h1Match) {
      title = h1Match[1]
      // Remove the H1 from content if it's at the very beginning
      if (body.trim().startsWith('# ')) {
        noteContent = body.replace(/^#\s+.+\n*/, '')
      }
    }
  } else {
    // If title is from front matter, remove duplicate H1 if present
    const h1Regex = new RegExp(`^#\\s+${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\n*`, 'm')
    noteContent = body.replace(h1Regex, '')
  }

  // Extract tags
  const tags = Array.isArray(frontMatter.tags)
    ? frontMatter.tags
    : []

  return {
    title: title || 'Imported Note',
    content: noteContent.trim(),
    tags: tags as string[]
  }
}

/**
 * Import notes from a ZIP file
 */
export async function importFromZip(file: File): Promise<Array<{
  title: string
  content: string
  tags: string[]
}>> {
  const zip = await JSZip.loadAsync(file)
  const notes: Array<{ title: string; content: string; tags: string[] }> = []

  const mdFiles = Object.keys(zip.files).filter(
    name => name.endsWith('.md') && !zip.files[name].dir
  )

  // Limit to 50 files
  const filesToProcess = mdFiles.slice(0, 50)

  for (const filename of filesToProcess) {
    const content = await zip.files[filename].async('string')
    const parsed = parseMarkdownFile(content)
    notes.push(parsed)
  }

  return notes
}

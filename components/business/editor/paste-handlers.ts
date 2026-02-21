import { DOMParser as ProseMirrorDOMParser, Slice } from '@tiptap/pm/model'
import type { EditorView } from '@tiptap/pm/view'
import { marked } from './editor-config'

interface PasteHandlerOptions {
  uploadImage: (file: File) => void
  uploadMultipleImages: (files: File[]) => void
}

/**
 * Detect if text appears to be from CLI output (like Claude Code CLI)
 */
function isCLIText(text: string): boolean {
  const lines = text.split('\n')
  if (lines.length < 3) return false

  const terminalWidths = [76, 77, 78, 79, 80, 81, 118, 119, 120, 121]
  let fixedWidthLines = 0
  let midSentenceBreaks = 0
  let totalNonEmptyLines = 0

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd()
    if (line.length === 0) continue
    totalNonEmptyLines++

    if (terminalWidths.includes(line.length)) {
      fixedWidthLines++
    }

    const nextLine = lines[i + 1]?.trim()
    if (nextLine && line.length > 20) {
      const endsWithPunctuation = /[.!?:。！？：]$/.test(line)
      const nextStartsLower = /^[a-z]/.test(nextLine)
      const lineEndsWithWord = /[a-zA-Z,]$/.test(line)

      if (!endsWithPunctuation && (nextStartsLower || lineEndsWithWord)) {
        midSentenceBreaks++
      }
    }
  }

  const fixedWidthRatio = fixedWidthLines / totalNonEmptyLines
  const midSentenceRatio = midSentenceBreaks / totalNonEmptyLines

  return (fixedWidthRatio > 0.3 || midSentenceRatio > 0.2) && totalNonEmptyLines > 3
}

/**
 * Clean CLI text by merging hard-wrapped lines into proper paragraphs
 * Preserves code blocks and intentional formatting
 */
function cleanCLIText(text: string): string {
  let cleaned = text
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[ \t]+$/gm, '')
    .replace(/^[ \t]+/gm, '')
    .replace(/ {2,}/g, ' ')

  const codeBlocks: string[] = []
  cleaned = cleaned.replace(/```[\s\S]*?```/g, (match) => {
    codeBlocks.push(match)
    return `__CODE_BLOCK_${codeBlocks.length - 1}__`
  })

  const inlineCode: string[] = []
  cleaned = cleaned.replace(/`[^`]+`/g, (match) => {
    inlineCode.push(match)
    return `__INLINE_CODE_${inlineCode.length - 1}__`
  })

  const paragraphs = cleaned.split(/\n{2,}/)

  const cleanedParagraphs = paragraphs.map(para => {
    para = para.trim()
    if (!para) return ''

    if (/^[-*•]\s/.test(para) || /^\d+\.\s/.test(para)) {
      return para.split('\n')
        .map(line => line.trim())
        .filter(line => line)
        .join('\n')
    }

    if (/^#+\s/.test(para) || /^[=-]+$/.test(para)) {
      return para
    }

    const merged = para
      .split('\n')
      .map(line => line.trim())
      .filter(line => line)
      .join(' ')
      .replace(/ {2,}/g, ' ')
      .trim()

    return merged
  })

  let result = cleanedParagraphs.filter(p => p).join('\n\n')

  result = result
    .replace(/ {2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  codeBlocks.forEach((block, i) => {
    result = result.replace(`__CODE_BLOCK_${i}__`, block)
  })

  inlineCode.forEach((code, i) => {
    result = result.replace(`__INLINE_CODE_${i}__`, code)
  })

  return result
}

/**
 * Detect if text content contains markdown syntax
 */
function isMarkdownContent(text: string): boolean {
  const markdownPatterns = [
    /^#{1,6}\s+/m,
    /\*\*[^*]+\*\*/,
    /\*[^*]+\*/,
    /__[^_]+__/,
    /_[^_]+_/,
    /~~[^~]+~~/,
    /`[^`]+`/,
    /```[\s\S]*?```/,
    /^\s*[-*+]\s+/m,
    /^\s*\d+\.\s+/m,
    /^\s*>\s+/m,
    /\[([^\]]+)\]\(([^)]+)\)/,
    /!\[([^\]]*)\]\(([^)]+)\)/,
    /^\s*\|.+\|/m,
    /^\s*[-:]+\s*\|/m,
    /^\s*-{3,}/m,
    /^\s*\*{3,}/m,
    /^\s*\[([^\]]+)\]:\s*/m,
    /^\s*- \[[x ]\]/im,
  ]

  return markdownPatterns.some(pattern => pattern.test(text))
}

/**
 * Convert markdown text to HTML using marked
 */
function parseMarkdownToHtml(markdown: string): string {
  try {
    const cleaned = markdown
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()

    const html = marked.parse(cleaned, { async: false }) as string

    const cleanedHtml = html
      .replace(/<p>\s*<\/p>/g, '')
      .replace(/(<br\s*\/?>\s*){2,}/g, '<br>')

    return cleanedHtml
  } catch (error) {
    console.error('Markdown parse error:', error)
    return markdown
  }
}

export function createPasteHandlers({ uploadImage, uploadMultipleImages }: PasteHandlerOptions) {
  return {
    handleDrop: (view: EditorView, event: DragEvent, _slice: Slice, moved: boolean) => {
      if (event.dataTransfer?.types.includes('application/x-tiptap-block-drag')) {
        return true
      }

      if (!moved && event.dataTransfer?.files?.length) {
        const files = Array.from(event.dataTransfer.files)
        const images = files.filter((file) => file.type.startsWith('image/'))

        if (images.length > 0) {
          event.preventDefault()
          uploadMultipleImages(images)
          return true
        }
      }
      return false
    },
    handlePaste: (view: EditorView, event: ClipboardEvent) => {
      const clipboardData = event.clipboardData
      if (!clipboardData) return false

      const items = clipboardData.items
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          event.preventDefault()
          const file = item.getAsFile()
          if (file) uploadImage(file)
          return true
        }
      }

      const htmlContent = clipboardData.getData('text/html')
      if (htmlContent && htmlContent.trim().length > 0) {
        return false
      }

      const textContent = clipboardData.getData('text/plain')
      if (textContent && isCLIText(textContent)) {
        event.preventDefault()

        const cleanedText = cleanCLIText(textContent)

        if (isMarkdownContent(cleanedText)) {
          const html = parseMarkdownToHtml(cleanedText)
          const tempContainer = document.createElement('div')
          tempContainer.innerHTML = html

          const parser = ProseMirrorDOMParser.fromSchema(view.state.schema)
          const parsedDoc = parser.parse(tempContainer, {
            preserveWhitespace: false,
          })

          const { state, dispatch } = view
          const content = parsedDoc.content
          const tr = state.tr.replaceSelection(new Slice(content, 0, 0))
          dispatch(tr)
        } else {
          const paragraphs = cleanedText.split('\n\n').filter(p => p.trim())
          const content = paragraphs.map(p => ({
            type: 'paragraph',
            content: [{ type: 'text', text: p.trim() }],
          }))

          const { state, dispatch } = view
          const fragment = state.schema.nodeFromJSON({
            type: 'doc',
            content,
          }).content

          const tr = state.tr.replaceSelection(new Slice(fragment, 0, 0))
          dispatch(tr)
        }

        return true
      }

      if (textContent && isMarkdownContent(textContent)) {
        event.preventDefault()

        const html = parseMarkdownToHtml(textContent)
        const tempContainer = document.createElement('div')
        tempContainer.innerHTML = html

        const parser = ProseMirrorDOMParser.fromSchema(view.state.schema)
        const parsedDoc = parser.parse(tempContainer, {
          preserveWhitespace: false,
        })

        const { state, dispatch } = view
        const content = parsedDoc.content
        const tr = state.tr.replaceSelection(new Slice(content, 0, 0))
        dispatch(tr)

        return true
      }

      return false
    },
  }
}

import { common, createLowlight } from 'lowlight'
import { marked } from 'marked'
import { cn } from '@/lib/utils'

export const lowlight = createLowlight(common)

marked.setOptions({
  breaks: false,
  gfm: true,
})

export const editorClassName = cn(
  'prose prose-custom max-w-none focus:outline-none',
  // Heading styles - make them visually distinct
  'prose-headings:text-[var(--craft-text-primary)]',
  'prose-h1:text-[32px] prose-h1:font-bold prose-h1:tracking-tight prose-h1:mb-4 prose-h1:mt-6',
  'prose-h2:text-[24px] prose-h2:font-semibold prose-h2:tracking-tight prose-h2:mb-3 prose-h2:mt-5',
  'prose-h3:text-[20px] prose-h3:font-semibold prose-h3:mb-2 prose-h3:mt-4',
  // Paragraph and list styles - use inherit to respect textColor prop from parent
  'prose-p:text-[16px] prose-p:leading-[1.7]',
  'prose-li:text-[16px]',
  // Code styles
  'prose-code:text-[14px] prose-code:text-[var(--craft-text-primary)] prose-code:bg-[var(--craft-bg-secondary)] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-[4px] prose-code:border prose-code:border-[var(--craft-border)]',
  // Blockquote styles
  'prose-blockquote:border-l-2 prose-blockquote:border-l-[var(--craft-accent)] prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-[var(--craft-text-muted)]',
)

export { marked }

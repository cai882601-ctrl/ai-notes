'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'
import { StyledDivider } from './StyledDivider'
import type { DividerStyle } from '@/lib/database.types'

interface MarkdownPreviewProps {
  content: string
  className?: string
  dividerStyle?: DividerStyle
}

export function MarkdownPreview({ content, className, dividerStyle = 'line' }: MarkdownPreviewProps) {
  return (
    <div
      className={cn(
        'prose prose-neutral dark:prose-invert max-w-none',
        'prose-headings:text-foreground',
        'prose-p:text-foreground/90',
        'prose-strong:text-foreground',
        'prose-a:text-primary prose-a:no-underline hover:prose-a:underline',
        'prose-code:text-foreground prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none',
        'prose-pre:bg-card prose-pre:border prose-pre:border-border',
        'prose-blockquote:border-primary prose-blockquote:text-muted-foreground',
        'prose-li:marker:text-primary',
        'prose-hr:border-border',
        'prose-img:rounded-lg',
        className
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Custom heading with anchor
          h1: ({ children, ...props }) => (
            <h1 className="text-3xl font-bold border-b border-border pb-2 mb-4" {...props}>
              {children}
            </h1>
          ),
          h2: ({ children, ...props }) => (
            <h2 className="text-2xl font-semibold border-b border-border/50 pb-1 mb-3" {...props}>
              {children}
            </h2>
          ),
          h3: ({ children, ...props }) => (
            <h3 className="text-xl font-semibold mb-2" {...props}>
              {children}
            </h3>
          ),
          // Custom code block
          code: ({ className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || '')
            const isInline = !match && typeof children === 'string' && !children.includes('\n')

            if (isInline) {
              return (
                <code
                  className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono"
                  {...props}
                >
                  {children}
                </code>
              )
            }

            return (
              <code className={cn('block', className)} {...props}>
                {children}
              </code>
            )
          },
          // Custom pre for code blocks
          pre: ({ children, ...props }) => (
            <pre
              className="bg-card border border-border rounded-lg p-4 overflow-x-auto"
              {...props}
            >
              {children}
            </pre>
          ),
          // Custom blockquote
          blockquote: ({ children, ...props }) => (
            <blockquote
              className="border-l-4 border-primary pl-4 italic text-muted-foreground"
              {...props}
            >
              {children}
            </blockquote>
          ),
          // Custom table
          table: ({ children, ...props }) => (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse" {...props}>
                {children}
              </table>
            </div>
          ),
          th: ({ children, ...props }) => (
            <th
              className="border border-border bg-muted px-4 py-2 text-left font-semibold"
              {...props}
            >
              {children}
            </th>
          ),
          td: ({ children, ...props }) => (
            <td className="border border-border px-4 py-2" {...props}>
              {children}
            </td>
          ),
          // Custom checkbox
          input: ({ type, checked, ...props }) => {
            if (type === 'checkbox') {
              return (
                <input
                  type="checkbox"
                  checked={checked}
                  readOnly
                  className="mr-2 h-4 w-4 rounded border-primary text-primary focus:ring-primary"
                  {...props}
                />
              )
            }
            return <input type={type} {...props} />
          },
          // Custom link
          a: ({ href, children, ...props }) => (
            <a
              href={href}
              target={href?.startsWith('http') ? '_blank' : undefined}
              rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="text-primary hover:underline"
              {...props}
            >
              {children}
            </a>
          ),
          // Custom horizontal rule with styled divider
          hr: () => <StyledDivider style={dividerStyle} />,
        }}
      >
        {content || '*Start typing to see preview...*'}
      </ReactMarkdown>
    </div>
  )
}

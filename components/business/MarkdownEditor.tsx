'use client'

import { useCallback, useMemo } from 'react'
import dynamic from 'next/dynamic'
import CodeMirror from '@uiw/react-codemirror'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { EditorView } from '@codemirror/view'
import { cn } from '@/lib/utils'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  readOnly?: boolean
  autoFocus?: boolean
  minHeight?: string
  className?: string
}

function MarkdownEditorInner({
  value,
  onChange,
  placeholder = 'Start writing in Markdown...',
  readOnly = false,
  autoFocus = false,
  minHeight = '400px',
  className,
}: MarkdownEditorProps) {
  const handleChange = useCallback(
    (val: string) => {
      onChange(val)
    },
    [onChange]
  )

  // Custom theme that adapts to CSS variables
  const customTheme = useMemo(
    () =>
      EditorView.theme({
        '&': {
          backgroundColor: 'transparent',
          fontSize: '14px',
        },
        '.cm-content': {
          caretColor: 'var(--primary)',
          fontFamily: 'var(--font-geist-mono), ui-monospace, monospace',
          padding: '16px',
        },
        '.cm-cursor': {
          borderLeftColor: 'var(--primary)',
        },
        '&.cm-focused .cm-cursor': {
          borderLeftColor: 'var(--primary)',
        },
        '.cm-activeLine': {
          backgroundColor: 'var(--primary-10, rgba(34, 197, 94, 0.05))',
        },
        '&.cm-focused .cm-activeLine': {
          backgroundColor: 'var(--primary-10, rgba(34, 197, 94, 0.08))',
        },
        '.cm-selectionBackground': {
          backgroundColor: 'var(--primary-20, rgba(34, 197, 94, 0.2)) !important',
        },
        '&.cm-focused .cm-selectionBackground': {
          backgroundColor: 'var(--primary-20, rgba(34, 197, 94, 0.2)) !important',
        },
        '.cm-gutters': {
          backgroundColor: 'transparent',
          borderRight: '1px solid var(--border)',
          color: 'var(--muted-foreground)',
        },
        '.cm-activeLineGutter': {
          backgroundColor: 'var(--primary-10, rgba(34, 197, 94, 0.05))',
        },
        '.cm-placeholder': {
          color: 'var(--muted-foreground)',
          fontStyle: 'italic',
        },
        // Markdown syntax highlighting
        '.cm-header': {
          color: 'var(--primary)',
          fontWeight: 'bold',
        },
        '.cm-strong': {
          fontWeight: 'bold',
        },
        '.cm-emphasis': {
          fontStyle: 'italic',
        },
        '.cm-strikethrough': {
          textDecoration: 'line-through',
        },
        '.cm-link': {
          color: 'var(--primary)',
          textDecoration: 'underline',
        },
        '.cm-url': {
          color: 'var(--muted-foreground)',
        },
        '.cm-quote': {
          color: 'var(--muted-foreground)',
          fontStyle: 'italic',
        },
        '.cm-list': {
          color: 'var(--primary)',
        },
        // Code blocks
        '.cm-inline-code': {
          backgroundColor: 'var(--muted)',
          borderRadius: '4px',
          padding: '2px 4px',
        },
      }),
    []
  )

  const extensions = useMemo(
    () => [
      markdown({
        base: markdownLanguage,
        codeLanguages: languages,
      }),
      EditorView.lineWrapping,
      customTheme,
    ],
    [customTheme]
  )

  return (
    <div
      className={cn(
        'rounded-lg border border-border overflow-hidden',
        'focus-within:ring-2 focus-within:ring-primary/50 focus-within:border-primary/50',
        'transition-colors',
        className
      )}
      style={{ minHeight }}
    >
      <CodeMirror
        value={value}
        onChange={handleChange}
        extensions={extensions}
        placeholder={placeholder}
        readOnly={readOnly}
        autoFocus={autoFocus}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          foldGutter: true,
          dropCursor: true,
          allowMultipleSelections: true,
          indentOnInput: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: false,
          rectangularSelection: true,
          crosshairCursor: false,
          highlightSelectionMatches: true,
          searchKeymap: true,
          drawSelection: true,
        }}
        className="h-full"
      />
    </div>
  )
}

export const MarkdownEditor = dynamic(
  () => Promise.resolve(MarkdownEditorInner),
  { ssr: false }
)

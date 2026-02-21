import StarterKit from '@tiptap/starter-kit'
import Heading from '@tiptap/extension-heading'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import Typography from '@tiptap/extension-typography'
import Color from '@tiptap/extension-color'
import { TextStyle } from '@tiptap/extension-text-style'
import { ResizableImage } from './ResizableImage'
import { SlashCommand } from './slash-command'
import { lowlight } from './editor-config'

export function createEditorExtensions(placeholder: string) {
  return [
    StarterKit.configure({
      codeBlock: false,
      heading: false,
      link: false,
      underline: false,
    }),
    Heading.configure({
      levels: [1, 2, 3],
      HTMLAttributes: {
        class: 'heading',
      },
    }).extend({
      renderHTML({ node, HTMLAttributes }) {
        const level = node.attrs.level as 1 | 2 | 3
        const classes: Record<1 | 2 | 3, string> = {
          1: 'text-[32px] font-bold leading-tight tracking-tight mt-6 mb-4 text-[var(--craft-text-primary)]',
          2: 'text-[24px] font-semibold leading-snug tracking-tight mt-5 mb-3 text-[var(--craft-text-primary)]',
          3: 'text-[20px] font-semibold leading-normal mt-4 mb-2 text-[var(--craft-text-primary)]',
        }
        return [`h${level}`, { ...HTMLAttributes, class: classes[level] }, 0]
      },
    }),
    SlashCommand,
    TaskList.configure({
      HTMLAttributes: {
        class: 'not-prose pl-0 space-y-1',
      },
    }),
    TaskItem.configure({
      HTMLAttributes: {
        class: 'flex items-start gap-2',
      },
      nested: true,
    }),
    Table.configure({
      resizable: true,
      HTMLAttributes: {
        class: 'border-collapse table-auto w-full my-4',
      },
    }),
    TableRow.configure({
      HTMLAttributes: {
        class: 'border-b border-[var(--craft-border)]',
      },
    }),
    TableHeader.configure({
      HTMLAttributes: {
        class: 'border border-[var(--craft-border)] px-3 py-2 text-left font-semibold bg-[var(--craft-bg-secondary)]',
      },
    }),
    TableCell.configure({
      HTMLAttributes: {
        class: 'border border-[var(--craft-border)] px-3 py-2',
      },
    }),
    Typography,
    TextStyle,
    Color.configure({
      types: ['textStyle'],
    }),
    ResizableImage,
    Link.configure({
      openOnClick: false,
      HTMLAttributes: {
        class: 'text-[var(--craft-accent)] underline decoration-[var(--craft-accent)]/30 hover:decoration-[var(--craft-accent)] transition-all cursor-pointer',
      },
    }),
    Placeholder.configure({
      placeholder,
      emptyEditorClass: 'is-editor-empty before:text-[var(--craft-text-muted)] before:content-[attr(data-placeholder)] before:float-left before:pointer-events-none before:h-0',
    }),
    Underline,
    TextAlign.configure({
      types: ['heading', 'paragraph'],
    }),
    Highlight.configure({
      multicolor: true,
      HTMLAttributes: {
        class: 'rounded-sm px-0.5',
      },
    }),
    CodeBlockLowlight.configure({
      lowlight,
      HTMLAttributes: {
        class: 'bg-[var(--craft-bg-secondary)] rounded-lg p-4 font-mono text-sm border border-[var(--craft-border)] overflow-x-auto my-4',
      },
    }),
    // TODO: Add Details/Toggle extension (@tiptap/extension-details) when it becomes
    // available as a stable TipTap v3 extension for collapsible content blocks.
  ]
}

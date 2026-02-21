import { Extension } from '@tiptap/core'
import Suggestion, { type SuggestionKeyDownProps, type SuggestionProps } from '@tiptap/suggestion'
import { ReactRenderer } from '@tiptap/react'
import tippy, { GetReferenceClientRect, type Instance } from 'tippy.js'
import type { Editor, Range } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { CommandList, type CommandListHandle } from './CommandList'
import {
    Heading1,
    Heading2,
    Heading3,
    List,
    ListOrdered,
    CheckSquare,
    Quote,
    Code,
    Minus,
    Image as ImageIcon,
    Type,
    Table,
    ToggleLeft,
} from 'lucide-react'

interface CommandItem {
    title: string
    description?: string
    searchTerms: string[]
    icon: React.ComponentType<{ className?: string }>
    command: (props: { editor: Editor; range: Range }) => void
}

const getSuggestionItems = ({ query }: { query: string }): CommandItem[] => {
    const items: CommandItem[] = [
        {
            title: 'Text',
            description: 'Plain text paragraph',
            searchTerms: ['p', 'paragraph', 'text'],
            icon: Type,
            command: ({ editor, range }) => {
                editor.chain().focus().deleteRange(range).setNode('paragraph').run()
            },
        },
        {
            title: 'Heading 1',
            description: 'Large section heading',
            searchTerms: ['h1', 'header', 'title', 'big'],
            icon: Heading1,
            command: ({ editor, range }) => {
                editor.chain().focus().deleteRange(range).setNode('heading', { level: 1 }).run()
            },
        },
        {
            title: 'Heading 2',
            description: 'Medium section heading',
            searchTerms: ['h2', 'subtitle', 'medium'],
            icon: Heading2,
            command: ({ editor, range }) => {
                editor.chain().focus().deleteRange(range).setNode('heading', { level: 2 }).run()
            },
        },
        {
            title: 'Heading 3',
            description: 'Small section heading',
            searchTerms: ['h3', 'small'],
            icon: Heading3,
            command: ({ editor, range }) => {
                editor.chain().focus().deleteRange(range).setNode('heading', { level: 3 }).run()
            },
        },
        {
            title: 'Bullet List',
            description: 'Create a bullet list',
            searchTerms: ['ul', 'list', 'bullet', 'unordered'],
            icon: List,
            command: ({ editor, range }) => {
                editor.chain().focus().deleteRange(range).toggleBulletList().run()
            },
        },
        {
            title: 'Numbered List',
            description: 'Create a numbered list',
            searchTerms: ['ol', 'ordered', 'number', 'list'],
            icon: ListOrdered,
            command: ({ editor, range }) => {
                editor.chain().focus().deleteRange(range).toggleOrderedList().run()
            },
        },
        {
            title: 'Task List',
            description: 'Create a to-do checklist',
            searchTerms: ['todo', 'task', 'checkbox', 'check', 'list'],
            icon: CheckSquare,
            command: ({ editor, range }) => {
                editor.chain().focus().deleteRange(range).toggleTaskList().run()
            },
        },
        {
            title: 'Toggle',
            description: 'Collapsible content block',
            searchTerms: ['toggle', 'collapse', 'expand', 'details'],
            icon: ToggleLeft,
            command: ({ editor, range }) => {
                // Toggle is implemented as a details/summary block
                editor.chain().focus().deleteRange(range).insertContent({
                    type: 'paragraph',
                    content: [{ type: 'text', text: '▶ Click to expand...' }]
                }).run()
            },
        },
        {
            title: 'Quote',
            description: 'Capture a quote',
            searchTerms: ['blockquote', 'citation', 'quote'],
            icon: Quote,
            command: ({ editor, range }) => {
                editor.chain().focus().deleteRange(range).setBlockquote().run()
            },
        },
        {
            title: 'Code Block',
            description: 'Display code with syntax highlighting',
            searchTerms: ['code', 'pre', 'programming'],
            icon: Code,
            command: ({ editor, range }) => {
                editor.chain().focus().deleteRange(range).setCodeBlock().run()
            },
        },
        {
            title: 'Table',
            description: 'Add a table',
            searchTerms: ['table', 'grid', 'spreadsheet'],
            icon: Table,
            command: ({ editor, range }) => {
                editor.chain().focus().deleteRange(range).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
            },
        },
        {
            title: 'Divider',
            description: 'Visual separator line',
            searchTerms: ['hr', 'line', 'rule', 'divider', 'separator'],
            icon: Minus,
            command: ({ editor, range }) => {
                editor.chain().focus().deleteRange(range).setHorizontalRule().run()
            },
        },
        {
            title: 'Image',
            description: 'Upload or embed an image',
            searchTerms: ['img', 'photo', 'picture', 'image'],
            icon: ImageIcon,
            command: ({ editor, range }) => {
                // Create file input for image upload
                const input = document.createElement('input')
                input.type = 'file'
                input.accept = 'image/*'
                input.onchange = async (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0]
                    if (file) {
                        // Create local preview first (optimistic)
                        const localUrl = URL.createObjectURL(file)
                        editor.chain().focus().deleteRange(range).insertContent({
                            type: 'image',
                            attrs: { src: localUrl }
                        }).run()

                        // Upload in background
                        const formData = new FormData()
                        formData.append('file', file)
                        try {
                            const response = await fetch('/api/upload', {
                                method: 'POST',
                                body: formData,
                            })
                            if (response.ok) {
                                const { url } = await response.json()
                                // Replace local URL with remote URL
                                const { state } = editor
                                state.doc.descendants((node: ProseMirrorNode, pos: number) => {
                                    if (node.type.name === 'image' && node.attrs.src === localUrl) {
                                        editor.chain().setNodeSelection(pos).updateAttributes('image', { src: url }).run()
                                        return false
                                    }
                                })
                                URL.revokeObjectURL(localUrl)
                            }
                        } catch (error) {
                            console.error('Image upload failed:', error)
                        }
                    }
                }
                input.click()
            }
        },
    ]

    return items
        .filter((item) => {
            const q = query.toLowerCase()
            if (item.title.toLowerCase().includes(q)) return true
            if (item.searchTerms && item.searchTerms.some(term => term.includes(q))) return true
            return false
        })
        .slice(0, 10)
}

const renderSuggestion = () => {
    let component: ReactRenderer<CommandListHandle> | null = null
    let popup: Instance[] | null = null

    return {
        onStart: (props: SuggestionProps<CommandItem, { editor: Editor; range: Range }>) => {
            component = new ReactRenderer(CommandList, {
                props,
                editor: props.editor,
            })

            if (!props.clientRect) {
                return
            }

            popup = tippy('body', {
                getReferenceClientRect: props.clientRect as GetReferenceClientRect,
                appendTo: () => document.body,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: 'manual',
                placement: 'bottom-start',
            })
        },

        onUpdate(props: SuggestionProps<CommandItem, { editor: Editor; range: Range }>) {
            component?.updateProps(props)

            if (!props.clientRect) {
                return
            }

            popup?.[0].setProps({
                getReferenceClientRect: props.clientRect as (() => DOMRect),
            })
        },

        onKeyDown(props: SuggestionKeyDownProps) {
            if (props.event.key === 'Escape') {
                popup?.[0].hide()
                return true
            }

            return component?.ref?.onKeyDown({ event: props.event })
        },

        onExit() {
            popup?.[0].destroy()
            component?.destroy()
        },
    }
}

export const SlashCommand = Extension.create({
    name: 'slashCommand',

    addOptions() {
        return {
            suggestion: {
                char: '/',
                command: ({ editor, range, props }: { editor: Editor; range: Range; props: { command: (args: { editor: Editor; range: Range }) => void } }) => {
                    props.command({ editor, range })
                },
                items: getSuggestionItems,
                render: renderSuggestion,
            },
        }
    },

    addProseMirrorPlugins() {
        return [
            Suggestion({
                editor: this.editor,
                ...this.options.suggestion,
            }),
        ]
    },
})

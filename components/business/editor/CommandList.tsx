import React, { forwardRef, useEffect, useImperativeHandle, useState, useRef } from 'react'
import type { Editor, Range } from '@tiptap/core'
import { cn } from '@/lib/utils'

export interface CommandItemProps {
    title: string
    description?: string
    icon: React.ElementType
    command: (editor: Editor, range: Range) => void
}

interface CommandListProps {
    items: CommandItemProps[]
    command: (item: CommandItemProps) => void
    editor: Editor
    range: Range
}

export interface CommandListHandle {
    onKeyDown: ({ event }: { event: KeyboardEvent }) => boolean
}

export const CommandList = forwardRef<CommandListHandle, CommandListProps>((props, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0)
    const containerRef = useRef<HTMLDivElement>(null)
    const currentIndex = props.items.length
        ? Math.min(selectedIndex, props.items.length - 1)
        : 0

    const selectItem = (index: number) => {
        const item = props.items[index]
        if (item) {
            props.command(item)
        }
    }

    // Scroll selected item into view
    useEffect(() => {
        const container = containerRef.current
        if (!container) return
        const selectedButton = container.querySelector(`[data-index="${currentIndex}"]`)
        if (selectedButton) {
            selectedButton.scrollIntoView({ block: 'nearest' })
        }
    }, [currentIndex])

    useImperativeHandle(ref, () => ({
        onKeyDown: ({ event }: { event: KeyboardEvent }) => {
            if (event.key === 'ArrowUp') {
                if (!props.items.length) return false
                setSelectedIndex((currentIndex + props.items.length - 1) % props.items.length)
                return true
            }
            if (event.key === 'ArrowDown') {
                if (!props.items.length) return false
                setSelectedIndex((currentIndex + 1) % props.items.length)
                return true
            }
            if (event.key === 'Enter') {
                selectItem(currentIndex)
                return true
            }
            return false
        },
    }))

    return (
        <div
            ref={containerRef}
            className="z-50 min-w-[280px] max-h-[320px] overflow-y-auto overflow-x-hidden rounded-xl border border-[var(--craft-border)] bg-[color:var(--craft-bg-card)] p-1.5 shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
        >
            <div className="px-2 py-1.5 text-[10px] font-semibold text-craft-muted uppercase tracking-wider">
                Blocks
            </div>
            {props.items.length ? (
                props.items.map((item, index) => (
                    <button
                        key={index}
                        data-index={index}
                        className={cn(
                            'flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors text-left',
                            index === currentIndex ? 'bg-[var(--craft-accent-light)] text-[var(--craft-accent)]' : 'text-craft-primary hover:bg-craft-hover'
                        )}
                        onClick={() => selectItem(index)}
                        onMouseEnter={() => setSelectedIndex(index)}
                    >
                        <div className={cn(
                            "flex items-center justify-center w-8 h-8 rounded-lg border shadow-sm shrink-0",
                            index === currentIndex
                                ? "bg-[color:var(--craft-bg-card)] border-[var(--craft-accent)]/20 text-[var(--craft-accent)]"
                                : "bg-[color:var(--craft-bg-card)] border-[var(--craft-border)] text-craft-secondary"
                        )}>
                            {React.createElement(item.icon, { className: "h-4 w-4" })}
                        </div>
                        <div className="flex flex-col flex-1 min-w-0">
                            <span className="font-medium truncate">{item.title}</span>
                            {item.description && (
                                <span className="text-xs text-craft-muted truncate">{item.description}</span>
                            )}
                        </div>
                    </button>
                ))
            ) : (
                <div className="px-3 py-4 text-center text-sm text-craft-muted">
                    No matching blocks
                </div>
            )}
        </div>
    )
})

CommandList.displayName = 'CommandList'

'use client'

import { useEffect, useCallback } from 'react'

export interface KeyboardShortcut {
  key: string
  ctrl?: boolean
  meta?: boolean
  shift?: boolean
  alt?: boolean
  action: () => void
  description: string
  when?: () => boolean
}

interface UseKeyboardShortcutsOptions {
  shortcuts: KeyboardShortcut[]
  enabled?: boolean
}

/**
 * Check if user is on Mac
 */
export function isMac(): boolean {
  if (typeof window === 'undefined') return false
  return navigator.platform.toUpperCase().indexOf('MAC') >= 0
}

/**
 * Get the modifier key symbol for display
 */
export function getModifierSymbol(): string {
  return isMac() ? '⌘' : 'Ctrl'
}

/**
 * Format shortcut for display
 */
export function formatShortcut(shortcut: KeyboardShortcut): string {
  const parts: string[] = []

  if (shortcut.ctrl || shortcut.meta) {
    parts.push(getModifierSymbol())
  }
  if (shortcut.shift) {
    parts.push(isMac() ? '⇧' : 'Shift')
  }
  if (shortcut.alt) {
    parts.push(isMac() ? '⌥' : 'Alt')
  }

  // Format the key
  let keyDisplay = shortcut.key.toUpperCase()
  if (shortcut.key === '[') keyDisplay = '['
  if (shortcut.key === ']') keyDisplay = ']'
  if (shortcut.key === '\\') keyDisplay = '\\'
  if (shortcut.key === 'Escape') keyDisplay = 'Esc'

  parts.push(keyDisplay)

  return parts.join(' + ')
}

/**
 * useKeyboardShortcuts - Custom hook for handling keyboard shortcuts
 *
 * Features:
 * - Cross-platform support (Mac: ⌘, Windows/Linux: Ctrl)
 * - Prevents default browser behavior for registered shortcuts
 * - Conditional shortcuts (only active when condition is met)
 * - Can be disabled globally
 */
export function useKeyboardShortcuts({
  shortcuts,
  enabled = true,
}: UseKeyboardShortcutsOptions): void {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return

      // Don't trigger shortcuts when typing in inputs (except for specific shortcuts)
      const target = event.target as HTMLElement
      const isInput = target.tagName === 'INPUT' ||
                      target.tagName === 'TEXTAREA' ||
                      target.isContentEditable

      for (const shortcut of shortcuts) {
        // Check modifier keys
        const modifierMatch = isMac()
          ? (shortcut.meta || shortcut.ctrl) ? event.metaKey : !event.metaKey
          : (shortcut.ctrl || shortcut.meta) ? event.ctrlKey : !event.ctrlKey

        const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey
        const altMatch = shortcut.alt ? event.altKey : !event.altKey

        // Check if key matches (case-insensitive)
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase()

        if (modifierMatch && shiftMatch && altMatch && keyMatch) {
          // Check condition if provided
          if (shortcut.when && !shortcut.when()) {
            continue
          }

          // For save shortcut, allow even in inputs
          // For other shortcuts with modifiers, allow in inputs too
          if (isInput && !shortcut.ctrl && !shortcut.meta) {
            continue
          }

          event.preventDefault()
          event.stopPropagation()
          shortcut.action()
          return
        }
      }
    },
    [shortcuts, enabled]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}

/**
 * Pre-defined shortcut definitions for editor
 */
export function createEditorShortcuts(actions: {
  onSave: () => void
  onToggleLeftSidebar: () => void
  onToggleRightSidebar: () => void
  onSearch: () => void
  onFocusMode: () => void
  onTogglePageWidth: () => void
  isFocusMode: boolean
}): KeyboardShortcut[] {
  return [
    {
      key: 's',
      ctrl: true,
      meta: true,
      action: actions.onSave,
      description: 'Save note',
    },
    {
      key: '[',
      ctrl: true,
      meta: true,
      action: actions.onToggleLeftSidebar,
      description: 'Toggle left sidebar',
    },
    {
      key: ']',
      ctrl: true,
      meta: true,
      action: actions.onToggleRightSidebar,
      description: 'Toggle style panel',
    },
    {
      key: 'f',
      ctrl: true,
      meta: true,
      action: actions.onSearch,
      description: 'Search in document',
    },
    {
      key: 'e',
      ctrl: true,
      meta: true,
      action: actions.onFocusMode,
      description: 'Toggle focus mode',
    },
    {
      key: '\\',
      ctrl: true,
      meta: true,
      action: actions.onTogglePageWidth,
      description: 'Toggle page width',
    },
  ]
}

/**
 * Pre-defined shortcut definitions for global/dashboard use
 */
export function createGlobalShortcuts(actions: {
  onNewNote?: () => void
  onSearchFocus?: () => void
  onToggleSidebar?: () => void
}): KeyboardShortcut[] {
  const shortcuts: KeyboardShortcut[] = []

  if (actions.onNewNote) {
    shortcuts.push({
      key: 'n',
      ctrl: true,
      meta: true,
      action: actions.onNewNote,
      description: 'Create new note',
    })
  }

  if (actions.onSearchFocus) {
    shortcuts.push({
      key: 'f',
      ctrl: true,
      meta: true,
      shift: true,
      action: actions.onSearchFocus,
      description: 'Focus search bar',
    })
  }

  if (actions.onToggleSidebar) {
    shortcuts.push({
      key: '\\',
      ctrl: true,
      meta: true,
      action: actions.onToggleSidebar,
      description: 'Toggle sidebar',
    })
  }

  return shortcuts
}

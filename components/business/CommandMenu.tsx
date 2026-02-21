'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText,
  Plus,
  LayoutGrid,
  CheckSquare,
  Calendar,
  Sparkles,
  Radar,
  Trash2,
} from 'lucide-react'
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from '@/components/ui/command'
import { Dialog, DialogContent } from '@/components/ui/dialog'

interface SearchResult {
  id: string
  title: string
  content?: string | null
  updated_at?: string
}

interface CommandMenuProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }

    const timer = setTimeout(async () => {
      setIsSearching(true)
      try {
        const res = await fetch(`/api/notes/search?q=${encodeURIComponent(query)}&limit=10`)
        if (res.ok) {
          const data = await res.json()
          setResults(data.results || [])
        }
      } catch {
        // Silently fail
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  // Reset on close
  useEffect(() => {
    if (!open) {
      setQuery('')
      setResults([])
    }
  }, [open])

  const runCommand = useCallback((command: () => void) => {
    onOpenChange(false)
    command()
  }, [onOpenChange])

  const handleCreateNote = async () => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: '', content: '' }),
      })
      if (res.ok) {
        const data = await res.json()
        router.push(`/note/${data.id}`)
      }
    } catch (error) {
      console.error('Failed to create note:', error)
    }
  }

  // Get snippet from content
  const getSnippet = (content: string | null | undefined, maxLength = 60) => {
    if (!content) return ''
    // Strip HTML tags
    const text = content.replace(/<[^>]*>/g, '').trim()
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 shadow-lg max-w-lg" showCloseButton={false}>
        <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground">
          <CommandInput
            placeholder="Search notes or type a command..."
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            <CommandEmpty>
              {isSearching ? 'Searching...' : 'No results found.'}
            </CommandEmpty>

            {/* Search Results */}
            {results.length > 0 && (
              <CommandGroup heading="Notes">
                {results.map((result) => (
                  <CommandItem
                    key={result.id}
                    value={`note-${result.id}-${result.title}`}
                    onSelect={() => runCommand(() => router.push(`/note/${result.id}`))}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="truncate">{result.title || 'Untitled'}</span>
                      {result.content && (
                        <span className="text-xs text-muted-foreground truncate">
                          {getSnippet(result.content)}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {/* Actions */}
            <CommandGroup heading="Actions">
              <CommandItem
                onSelect={() => runCommand(handleCreateNote)}
              >
                <Plus className="mr-2 h-4 w-4" />
                New Note
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            {/* Navigation */}
            <CommandGroup heading="Navigation">
              <CommandItem onSelect={() => runCommand(() => router.push('/dashboard'))}>
                <LayoutGrid className="mr-2 h-4 w-4" />
                All Folders
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => router.push('/tasks'))}>
                <CheckSquare className="mr-2 h-4 w-4" />
                Tasks
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => router.push('/calendar'))}>
                <Calendar className="mr-2 h-4 w-4" />
                Calendar
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => router.push('/imagine'))}>
                <Sparkles className="mr-2 h-4 w-4" />
                Imagine
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => router.push('/monitor'))}>
                <Radar className="mr-2 h-4 w-4" />
                Monitor
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => router.push('/trash'))}>
                <Trash2 className="mr-2 h-4 w-4" />
                Trash
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

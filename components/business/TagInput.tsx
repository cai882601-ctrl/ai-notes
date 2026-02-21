'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Plus, Loader2 } from 'lucide-react'
import { TagBadge } from './TagBadge'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { tagSchema } from '@/lib/validations'
import type { Tag } from '@/lib/database.types'

interface TagInputProps {
  noteId: string
  selectedTags: Tag[]
  onTagsChange: (tags: Tag[]) => void
  className?: string
}

// Predefined colors for new tags
const TAG_COLORS = [
  '#22c55e', // green
  '#3b82f6', // blue
  '#f59e0b', // amber
  '#ec4899', // pink
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#ef4444', // red
  '#10b981', // emerald
]

// Color hex to name mapping for accessible labels
const COLOR_NAMES: Record<string, string> = {
  '#22c55e': 'Green',
  '#3b82f6': 'Blue',
  '#f59e0b': 'Amber',
  '#ec4899': 'Pink',
  '#8b5cf6': 'Violet',
  '#06b6d4': 'Cyan',
  '#ef4444': 'Red',
  '#10b981': 'Emerald',
}

export function TagInput({
  noteId,
  selectedTags,
  onTagsChange,
  className
}: TagInputProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [allTags, setAllTags] = useState<Tag[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [selectedColor, setSelectedColor] = useState(TAG_COLORS[0])
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Fetch all user tags
  const fetchTags = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/tags')
      if (response.ok) {
        const data = await response.json()
        setAllTags(data.tags || [])
      }
    } catch (error) {
      console.error('Failed to fetch tags:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTags()
  }, [fetchTags])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Filter tags based on input
  const filteredTags = allTags.filter(tag =>
    tag.name.toLowerCase().includes(inputValue.toLowerCase()) &&
    !selectedTags.some(st => st.id === tag.id)
  )

  const canCreateNew = inputValue.trim().length > 0 &&
    !allTags.some(t => t.name.toLowerCase() === inputValue.toLowerCase())

  const handleAddTag = async (tag: Tag) => {
    setIsAdding(true)
    try {
      const response = await fetch(`/api/notes/${noteId}/tags`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tagId: tag.id })
      })

      if (response.ok) {
        onTagsChange([...selectedTags, tag])
        setInputValue('')
      }
    } catch (error) {
      console.error('Failed to add tag:', error)
    } finally {
      setIsAdding(false)
    }
  }

  const handleCreateAndAdd = async () => {
    if (!inputValue.trim()) return
    const validation = tagSchema.safeParse({ name: inputValue.trim() })
    if (!validation.success) {
      toast.error(validation.error.issues[0].message)
      return
    }

    setIsAdding(true)
    try {
      const response = await fetch(`/api/notes/${noteId}/tags`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tagName: validation.data.name,
          tagColor: selectedColor
        })
      })

      if (response.ok) {
        const data = await response.json()
        onTagsChange([...selectedTags, data.tag])
        setAllTags(prev => [...prev, data.tag])
        setInputValue('')
        setSelectedColor(TAG_COLORS[0]) // Reset to default
      }
    } catch (error) {
      console.error('Failed to create tag:', error)
    } finally {
      setIsAdding(false)
    }
  }

  const handleRemoveTag = async (tagId: string) => {
    try {
      const response = await fetch(`/api/notes/${noteId}/tags?tagId=${tagId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        onTagsChange(selectedTags.filter(t => t.id !== tagId))
      }
    } catch (error) {
      console.error('Failed to remove tag:', error)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (filteredTags.length > 0) {
        handleAddTag(filteredTags[0])
      } else if (canCreateNew) {
        handleCreateAndAdd()
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      inputRef.current?.blur()
    }
  }

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {/* Selected tags */}
      <div className="flex flex-wrap gap-1.5 mb-2">
        {selectedTags.map(tag => (
          <TagBadge
            key={tag.id}
            name={tag.name}
            color={tag.color}
            removable
            onRemove={() => handleRemoveTag(tag.id)}
          />
        ))}
      </div>

      {/* Input */}
      <div className="relative">
        <label htmlFor="tag-input" className="sr-only">Add tag</label>
        <input
          ref={inputRef}
          id="tag-input"
          name="tag-input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Add tag..."
          disabled={isAdding}
          className={cn(
            'w-full px-3 py-1.5 text-sm rounded-lg',
            'bg-muted/50 border border-border',
            'focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary',
            'placeholder:text-muted-foreground',
            'disabled:opacity-50'
          )}
        />
        {isAdding && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (inputValue || filteredTags.length > 0) && (
        <div className="absolute z-50 w-full mt-1 py-1 bg-popover border border-border rounded-lg shadow-lg max-h-48 overflow-auto">
          {isLoading ? (
            <div className="px-3 py-2 text-sm text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading tags...
            </div>
          ) : (
            <>
              {filteredTags.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => handleAddTag(tag)}
                  disabled={isAdding}
                  className="w-full px-3 py-1.5 text-left text-sm hover:bg-muted/50 transition-colors flex items-center gap-2"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: tag.color }}
                  />
                  {tag.name}
                </button>
              ))}

              {canCreateNew && (
                <div className="border-t border-border mt-1 pt-1">
                  {/* Color picker */}
                  <div className="px-3 py-2">
                    <div className="text-xs text-muted-foreground mb-1.5">Choose color:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {TAG_COLORS.map(color => (
                        <button
                          key={color}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedColor(color)
                          }}
                          aria-label={`Select ${COLOR_NAMES[color] || color}`}
                          className={cn(
                            'w-5 h-5 rounded-full transition-all',
                            selectedColor === color
                              ? 'ring-2 ring-offset-1 ring-primary scale-110'
                              : 'hover:scale-110'
                          )}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                  {/* Create button with preview */}
                  <button
                    onClick={handleCreateAndAdd}
                    disabled={isAdding}
                    className="w-full px-3 py-1.5 text-left text-sm hover:bg-muted/50 transition-colors flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4 text-primary" />
                    <span className="text-primary">Create</span>
                    <TagBadge name={inputValue.trim()} color={selectedColor} size="sm" />
                  </button>
                </div>
              )}

              {filteredTags.length === 0 && !canCreateNew && (
                <div className="px-3 py-2 text-sm text-muted-foreground">
                  No matching tags
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

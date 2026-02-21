'use client'

import { useState, useEffect, useCallback } from 'react'
import { Tags, ChevronDown, ChevronRight, Loader2, X, Pencil, Check } from 'lucide-react'
import { TagBadge } from './TagBadge'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import type { Tag } from '@/lib/database.types'

// Extended tag type with note count
interface TagWithCount extends Tag {
  note_count?: number
}

// Predefined tag colors
const TAG_COLORS = [
  '#22c55e', // green
  '#3b82f6', // blue
  '#f59e0b', // amber
  '#ec4899', // pink
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#ef4444', // red
  '#10b981', // emerald
  '#f97316', // orange
  '#6366f1', // indigo
]

interface TagsSidebarProps {
  selectedTagId: string | null
  onTagSelect: (tagId: string | null) => void
  className?: string
}

export function TagsSidebar({
  selectedTagId,
  onTagSelect,
  className
}: TagsSidebarProps) {
  const [tags, setTags] = useState<TagWithCount[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExpanded, setIsExpanded] = useState(true)
  const [editingTag, setEditingTag] = useState<TagWithCount | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const fetchTags = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/tags')
      if (response.ok) {
        const data = await response.json()
        setTags(data.tags || [])
      }
    } catch (error) {
      console.error('Failed to fetch tags:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const deleteTag = useCallback(async (tagId: string, e: React.MouseEvent) => {
    e.stopPropagation()

    try {
      const response = await fetch(`/api/tags?id=${tagId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setTags(prev => prev.filter(t => t.id !== tagId))
        if (selectedTagId === tagId) {
          onTagSelect(null)
        }
      }
    } catch (error) {
      console.error('Failed to delete tag:', error)
    }
  }, [selectedTagId, onTagSelect])

  const startEditing = (tag: TagWithCount, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingTag(tag)
    setEditName(tag.name)
    setEditColor(tag.color || '#22c55e')
  }

  const saveTag = async () => {
    if (!editingTag || !editName.trim()) return

    setIsSaving(true)
    try {
      const response = await fetch('/api/tags', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingTag.id,
          name: editName.trim(),
          color: editColor
        })
      })

      if (response.ok) {
        const data = await response.json()
        setTags(prev => prev.map(t => t.id === editingTag.id ? data.tag : t))
        setEditingTag(null)
      }
    } catch (error) {
      console.error('Failed to update tag:', error)
    } finally {
      setIsSaving(false)
    }
  }

  useEffect(() => {
    fetchTags()
  }, [fetchTags])

  return (
    <div className={cn('', className)}>
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors w-full"
      >
        {isExpanded ? (
          <ChevronDown className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
        <Tags className="h-4 w-4" />
        <span>Tags</span>
        <span className="ml-auto text-xs bg-muted rounded-full px-2 py-0.5">
          {tags.length}
        </span>
      </button>

      {/* Tag list */}
      {isExpanded && (
        <div className="mt-3 space-y-1">
          {isLoading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading...
            </div>
          ) : tags.length === 0 ? (
            <div className="text-sm text-muted-foreground py-2 px-3">
              No tags yet. Open a note to add tags.
            </div>
          ) : (
            <>
              {/* All notes option */}
              <button
                onClick={() => onTagSelect(null)}
                className={cn(
                  'w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors',
                  selectedTagId === null
                    ? 'bg-primary/10 text-primary'
                    : 'hover:bg-muted/50 text-muted-foreground'
                )}
              >
                All Notes
              </button>

              {/* Tag buttons */}
              {tags.map(tag => (
                <div
                  key={tag.id}
                  className={cn(
                    'group w-full px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2',
                    selectedTagId === tag.id
                      ? 'bg-primary/10'
                      : 'hover:bg-muted/50'
                  )}
                >
                  <button
                    onClick={() => onTagSelect(tag.id)}
                    className="flex-1 text-left flex items-center gap-2"
                  >
                    <TagBadge
                      name={tag.name}
                      color={tag.color}
                      selected={selectedTagId === tag.id}
                    />
                    {tag.note_count !== undefined && tag.note_count > 0 && (
                      <span className="text-xs text-muted-foreground">
                        {tag.note_count}
                      </span>
                    )}
                  </button>

                  {/* Edit button with Popover */}
                  <Popover
                    open={editingTag?.id === tag.id}
                    onOpenChange={(open) => {
                      if (!open) setEditingTag(null)
                    }}
                  >
                    <PopoverTrigger asChild>
                      <button
                        onClick={(e) => startEditing(tag, e)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-muted rounded transition-all"
                        title="Edit tag"
                      >
                        <Pencil className="h-3 w-3 text-muted-foreground" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-64 p-3"
                      align="start"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="space-y-3">
                        <div className="text-sm font-medium">Edit Tag</div>

                        {/* Name input */}
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Name</label>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full px-2 py-1.5 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
                            placeholder="Tag name"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveTag()
                              if (e.key === 'Escape') setEditingTag(null)
                            }}
                          />
                        </div>

                        {/* Color picker */}
                        <div>
                          <label className="text-xs text-muted-foreground mb-1.5 block">Color</label>
                          <div className="flex flex-wrap gap-1.5">
                            {TAG_COLORS.map(color => (
                              <button
                                key={color}
                                onClick={() => setEditColor(color)}
                                className={cn(
                                  'w-6 h-6 rounded-full transition-all',
                                  editColor === color
                                    ? 'ring-2 ring-offset-2 ring-primary scale-110'
                                    : 'hover:scale-110'
                                )}
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Preview */}
                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">Preview</label>
                          <TagBadge name={editName || 'Tag'} color={editColor} />
                        </div>

                        {/* Save button */}
                        <button
                          onClick={saveTag}
                          disabled={isSaving || !editName.trim()}
                          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
                        >
                          {isSaving ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                          Save
                        </button>
                      </div>
                    </PopoverContent>
                  </Popover>

                  {/* Delete button */}
                  <button
                    onClick={(e) => deleteTag(tag.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/20 rounded transition-all"
                    title="Delete tag"
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}

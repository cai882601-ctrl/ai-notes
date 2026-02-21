'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Search,
  X,
  Clock,
  Filter,
  Calendar,
  Tag,
  ChevronDown
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover'
import { TagBadge } from './TagBadge'
import { useSearchHistory } from '@/lib/hooks/useSearchHistory'
import { cn } from '@/lib/utils'
import type { Tag as TagType } from '@/lib/database.types'

export type TimeFilter = 'all' | 'today' | 'week' | 'month'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onSearch?: (value: string) => void
  timeFilter: TimeFilter
  onTimeFilterChange: (filter: TimeFilter) => void
  selectedTagIds: string[]
  onTagFilterChange: (tagIds: string[]) => void
  availableTags: TagType[]
  className?: string
  debounceMs?: number
}

const TIME_FILTER_OPTIONS: { value: TimeFilter; label: string }[] = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' }
]

export function SearchBar({
  value,
  onChange,
  onSearch,
  timeFilter,
  onTimeFilterChange,
  selectedTagIds,
  onTagFilterChange,
  availableTags,
  className,
  debounceMs = 500  // Increased from 300ms for better performance
}: SearchBarProps) {
  const [inputValue, setInputValue] = useState(value)
  const [showHistory, setShowHistory] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const historyRef = useRef<HTMLDivElement>(null)

  const { history, addToHistory, removeFromHistory } = useSearchHistory()

  // Sync with external value
  useEffect(() => {
    setInputValue(value)
  }, [value])

  // Debounced onChange
  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue !== value) {
        onChange(inputValue)
      }
    }, debounceMs)

    return () => clearTimeout(timer)
  }, [inputValue, value, onChange, debounceMs])

  // Close history dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        historyRef.current &&
        !historyRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowHistory(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      addToHistory(inputValue)
      onSearch?.(inputValue)
      setShowHistory(false)
    } else if (e.key === 'Escape') {
      setShowHistory(false)
    }
  }

  const handleHistorySelect = (query: string) => {
    setInputValue(query)
    onChange(query)
    addToHistory(query)
    setShowHistory(false)
    inputRef.current?.focus()
  }

  const handleClear = () => {
    setInputValue('')
    onChange('')
    inputRef.current?.focus()
  }

  const toggleTagFilter = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      onTagFilterChange(selectedTagIds.filter((id) => id !== tagId))
    } else {
      onTagFilterChange([...selectedTagIds, tagId])
    }
  }

  const activeFiltersCount =
    (timeFilter !== 'all' ? 1 : 0) + selectedTagIds.length

  return (
    <div className={cn('relative flex gap-2', className)}>
      {/* Search Input */}
      <div className="relative flex-1" role="search">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          ref={inputRef}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => history.length > 0 && setShowHistory(true)}
          placeholder="Search notes..."
          aria-label="Search notes"
          name="search"
          className={cn(
            "pl-10 pr-10",
            // Spec 3.8: Search Bar
            "h-[32px] rounded-[12px]",
            "bg-transparent border-0 ring-0 focus-visible:ring-0",
            "text-[14px] text-[var(--craft-text-secondary)] placeholder:text-[var(--craft-text-muted)]",
            "hover:bg-[var(--craft-bg-hover)] focus:bg-[var(--craft-bg-active)] transition-colors duration-200"
          )}
        />
        {inputValue && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {/* Search History Dropdown */}
        {showHistory && history.length > 0 && (
          <div
            ref={historyRef}
            className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-lg z-50 overflow-hidden"
          >
            <div className="px-3 py-2 text-xs text-muted-foreground border-b border-border flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Recent Searches
            </div>
            <div className="max-h-48 overflow-auto">
              {history.map((item) => (
                <div
                  key={item.timestamp}
                  className="flex items-center gap-2 px-3 py-2 hover:bg-muted/50 cursor-pointer group"
                >
                  <button
                    onClick={() => handleHistorySelect(item.query)}
                    className="flex-1 text-left text-sm truncate"
                  >
                    {item.query}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      removeFromHistory(item.query)
                    }}
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Filter Button */}
      <Popover open={showFilters} onOpenChange={setShowFilters}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            aria-label="Filter options"
            className={cn(
              'shrink-0 relative',
              activeFiltersCount > 0 && 'border-primary'
            )}
          >
            <Filter className="h-4 w-4" />
            {activeFiltersCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-72">
          <div className="space-y-4">
            {/* Time Filter */}
            <div>
              <div className="flex items-center gap-2 text-sm font-medium mb-2">
                <Calendar className="h-4 w-4" />
                Time Range
              </div>
              <div className="grid grid-cols-2 gap-2">
                {TIME_FILTER_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    variant={timeFilter === option.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => onTimeFilterChange(option.value)}
                    className="justify-start"
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Tag Filter */}
            {availableTags.length > 0 && (
              <div>
                <div className="flex items-center gap-2 text-sm font-medium mb-2">
                  <Tag className="h-4 w-4" />
                  Tags
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableTags.map((tag) => (
                    <button
                      key={tag.id}
                      onClick={() => toggleTagFilter(tag.id)}
                      className={cn(
                        'transition-all',
                        selectedTagIds.includes(tag.id)
                          ? 'ring-2 ring-primary ring-offset-2 rounded'
                          : 'opacity-70 hover:opacity-100'
                      )}
                    >
                      <TagBadge
                        name={tag.name}
                        color={tag.color}
                        selected={selectedTagIds.includes(tag.id)}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Clear Filters */}
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => {
                  onTimeFilterChange('all')
                  onTagFilterChange([])
                }}
              >
                Clear All Filters
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

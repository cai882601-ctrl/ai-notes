'use client'

import { useEffect, useState, useMemo } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, FileText, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'
import { useNotesStore } from '@/lib/store/notes-store'
import { useRouter } from 'next/navigation'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths } from 'date-fns'

export default function CalendarPage() {
  const router = useRouter()
  const { notes, loadNotes, isLoading } = useNotesStore()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  // Get days in current month
  const days = useMemo(() => {
    const start = startOfMonth(currentMonth)
    const end = endOfMonth(currentMonth)
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  // Get notes for a specific date
  const getNotesForDate = (date: Date) => {
    return notes.filter(note => {
      const noteDate = note.updated_at ? new Date(note.updated_at) : null
      return noteDate && isSameDay(noteDate, date)
    })
  }

  // Get notes for selected date
  const selectedDateNotes = selectedDate ? getNotesForDate(selectedDate) : []

  // Get first day of week offset
  const firstDayOffset = startOfMonth(currentMonth).getDay()

  return (
    <div className="flex-1 min-w-0 bg-[var(--craft-bg-primary)] min-h-[calc(100vh-64px)]">
      {/* Page Header */}
      <div className="px-6 py-4 border-b border-[var(--craft-border)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[var(--craft-accent-light)]">
              <CalendarIcon className="h-5 w-5 text-[var(--craft-accent)]" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-[var(--craft-text-primary)]">Calendar</h1>
              <p className="text-sm text-[var(--craft-text-secondary)]">
                View your notes by date
              </p>
            </div>
          </div>
        </div>
      </div>

      {isLoading && notes.length === 0 ? (
        <div className="flex flex-col lg:flex-row">
          <div className="flex-1 p-6">
            <div className="flex items-center justify-between mb-6">
              <Skeleton className="h-7 w-40" />
              <div className="flex gap-2">
                <Skeleton className="h-9 w-9 rounded-md" />
                <Skeleton className="h-9 w-16 rounded-md" />
                <Skeleton className="h-9 w-9 rounded-md" />
              </div>
            </div>
            <div className="border border-[var(--craft-border)] rounded-xl overflow-hidden">
              <div className="grid grid-cols-7 bg-[var(--craft-bg-secondary)] border-b border-[var(--craft-border)]">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="py-3 flex justify-center">
                    <Skeleton className="h-4 w-8" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {Array.from({ length: 35 }).map((_, i) => (
                  <div key={i} className="h-24 p-2 border-b border-r border-[var(--craft-border)]">
                    <Skeleton className="h-4 w-4 mb-2" />
                    {i % 5 === 0 && <Skeleton className="h-3 w-full rounded" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-[var(--craft-border)] p-6">
            <Skeleton className="h-5 w-32 mb-4" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
      ) : (
      <div className="flex flex-col lg:flex-row">
        {/* Calendar Grid */}
        <div className="flex-1 p-6">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-[var(--craft-text-primary)]">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => setCurrentMonth(new Date())}
              >
                Today
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Calendar */}
          <div className="border border-[var(--craft-border)] rounded-xl overflow-hidden bg-[var(--craft-bg-card)]">
            {/* Weekday Headers */}
            <div className="grid grid-cols-7 bg-[var(--craft-bg-secondary)] border-b border-[var(--craft-border)]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="py-3 text-center text-xs font-medium text-[var(--craft-text-secondary)]">
                  {day}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7">
              {/* Empty cells for offset */}
              {Array.from({ length: firstDayOffset }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="h-24 border-b border-r border-[var(--craft-border)] bg-[var(--craft-bg-secondary)]/60"
                />
              ))}

              {/* Day cells */}
              {days.map((day, index) => {
                const dayNotes = getNotesForDate(day)
                const isToday = isSameDay(day, new Date())
                const isSelected = selectedDate && isSameDay(day, selectedDate)

                return (
                  <motion.div
                    key={day.toISOString()}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.01 }}
                    onClick={() => setSelectedDate(day)}
                    className={cn(
                      'h-24 p-2 border-b border-r border-[var(--craft-border)] cursor-pointer transition-colors',
                      'hover:bg-[var(--craft-bg-hover)]',
                      isSelected && 'bg-[var(--craft-accent-light)]',
                      isToday && 'bg-[var(--craft-accent-light)]/70'
                    )}
                  >
                    <div className={cn(
                      'text-sm font-medium mb-1',
                      isToday && 'text-[var(--craft-accent)]',
                      isSelected && 'text-[var(--craft-accent)]'
                    )}>
                      {format(day, 'd')}
                    </div>
                    {dayNotes.length > 0 && (
                      <div className="space-y-1">
                        {dayNotes.slice(0, 2).map(note => (
                          <div
                            key={note.id}
                            className="text-xs truncate text-[var(--craft-text-secondary)] bg-[var(--craft-accent-light)] rounded px-1 py-0.5"
                          >
                            {note.title || 'Untitled'}
                          </div>
                        ))}
                        {dayNotes.length > 2 && (
                          <div className="text-xs text-[var(--craft-text-muted)]">
                            +{dayNotes.length - 2} more
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Selected Date Notes */}
        <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-[var(--craft-border)] p-6">
          <h3 className="text-sm font-semibold text-[var(--craft-text-primary)] mb-4">
            {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'Select a date'}
          </h3>

          {selectedDate ? (
            selectedDateNotes.length > 0 ? (
              <div className="space-y-2">
                {selectedDateNotes.map(note => (
                  <div
                    key={note.id}
                    onClick={() => router.push(`/note/${note.id}`)}
                    className="p-3 rounded-lg border border-[var(--craft-border)] hover:bg-[var(--craft-bg-hover)] cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="h-4 w-4 text-[var(--craft-text-muted)]" />
                      <span className="text-sm font-medium text-[var(--craft-text-primary)] truncate">
                        {note.title || 'Untitled'}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--craft-text-secondary)] line-clamp-2">
                      {note.content?.slice(0, 100) || 'No content'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState compact title="No notes on this date" />
            )
          ) : (
            <EmptyState compact title="Click on a date to see notes" />
          )}
        </div>
      </div>
      )}
    </div>
  )
}

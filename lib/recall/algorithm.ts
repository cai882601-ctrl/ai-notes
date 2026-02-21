/**
 * Smart Recall Algorithm
 * Based on spaced repetition and forgetting curve principles
 */

import type { Note } from '@/lib/database.types'

export interface RecallNote extends Note {
  recall_score: number
  days_since_viewed: number
  days_since_created: number
}

/**
 * Calculate recall score for a note
 * Higher score = more likely to be forgotten = should be reviewed
 */
export function calculateRecallScore(note: Note): number {
  const now = new Date()

  // Days since last viewed (or created if never viewed)
  const lastViewed = note.last_viewed_at
    ? new Date(note.last_viewed_at)
    : note.created_at
      ? new Date(note.created_at)
      : now
  const daysSinceViewed = Math.floor((now.getTime() - lastViewed.getTime()) / (1000 * 60 * 60 * 24))

  // Days since created
  const createdAt = note.created_at ? new Date(note.created_at) : now
  const daysSinceCreated = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24))

  // View count factor (less views = higher score)
  const viewCount = note.view_count || 0
  const viewFactor = 1 / (1 + viewCount * 0.5)

  // Time decay factor (more days = higher score)
  // Using a logarithmic curve to prevent extreme values
  const timeFactor = Math.log2(Math.max(1, daysSinceViewed) + 1)

  // Content weight (longer content is more valuable to review)
  const contentLength = note.content?.length || 0
  const contentFactor = Math.min(1, contentLength / 500) // Cap at 500 chars

  // Age factor (newer notes are less important to recall)
  // Notes created in the last 3 days get lower priority
  const ageFactor = daysSinceCreated < 3 ? 0.3 : 1

  // Calculate final score
  const score = timeFactor * viewFactor * (0.5 + contentFactor * 0.5) * ageFactor

  return Math.round(score * 100) / 100
}

/**
 * Sort notes by recall priority
 */
export function sortByRecallPriority(notes: Note[]): RecallNote[] {
  const now = new Date()

  return notes
    .map(note => {
      const lastViewed = note.last_viewed_at
        ? new Date(note.last_viewed_at)
        : note.created_at
          ? new Date(note.created_at)
          : now
      const createdAt = note.created_at ? new Date(note.created_at) : now

      return {
        ...note,
        recall_score: calculateRecallScore(note),
        days_since_viewed: Math.floor((now.getTime() - lastViewed.getTime()) / (1000 * 60 * 60 * 24)),
        days_since_created: Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24)),
      }
    })
    .sort((a, b) => b.recall_score - a.recall_score)
}

/**
 * Get top N notes for recall
 */
export function getTopRecallNotes(notes: Note[], limit: number = 3): RecallNote[] {
  // Filter out notes with very short content
  const validNotes = notes.filter(note => (note.content?.length || 0) > 50)

  return sortByRecallPriority(validNotes).slice(0, limit)
}

/**
 * Format days since into human readable string
 */
export function formatDaysSince(days: number): string {
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`
  if (days < 365) return `${Math.floor(days / 30)} months ago`
  return `${Math.floor(days / 365)} years ago`
}

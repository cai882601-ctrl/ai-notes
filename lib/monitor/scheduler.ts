// Compute the next run time based on schedule type
export function computeNextRunAt(scheduleType: string, fromDate?: Date): string {
  const now = fromDate || new Date()
  const next = new Date(now)

  switch (scheduleType) {
    case 'hourly':
      next.setHours(next.getHours() + 1)
      break
    case 'six_hours':
      next.setHours(next.getHours() + 6)
      break
    case 'daily':
      next.setDate(next.getDate() + 1)
      break
    case 'weekly':
      next.setDate(next.getDate() + 7)
      break
    default:
      // Fallback to daily
      next.setDate(next.getDate() + 1)
  }

  return next.toISOString()
}

// Get human-readable schedule label
export function getScheduleLabel(scheduleType: string): string {
  switch (scheduleType) {
    case 'hourly': return 'Every hour'
    case 'six_hours': return 'Every 6 hours'
    case 'daily': return 'Daily'
    case 'weekly': return 'Weekly'
    case 'custom': return 'Custom'
    default: return scheduleType
  }
}

// Schedule type options for UI
export const SCHEDULE_OPTIONS = [
  { value: 'hourly', label: 'Every hour' },
  { value: 'six_hours', label: 'Every 6 hours' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
] as const

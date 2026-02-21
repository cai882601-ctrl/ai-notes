'use client'

import { useMemo } from 'react'
import { CheckSquare, Square, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Task {
  id: string
  text: string
  completed: boolean
}

interface DocumentTasksProps {
  content: string
  className?: string
}

/**
 * Extract tasks (checkboxes) from HTML content
 */
function extractTasks(html: string): Task[] {
  if (!html || typeof window === 'undefined') {
    return []
  }

  const tasks: Task[] = []
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')

  // Find all task list items (li with data-type="taskItem" or containing checkbox inputs)
  const taskItems = doc.querySelectorAll('li[data-type="taskItem"], li[data-checked], input[type="checkbox"]')

  taskItems.forEach((item, index) => {
    let text = ''
    let completed = false

    if (item.tagName === 'INPUT') {
      // Handle raw checkbox inputs
      const checkbox = item as HTMLInputElement
      completed = checkbox.checked
      const parent = checkbox.closest('li') || checkbox.parentElement
      text = parent?.textContent?.trim() || ''
    } else {
      // Handle task list items
      const li = item as HTMLLIElement
      completed = li.getAttribute('data-checked') === 'true'
      text = li.textContent?.trim() || ''
    }

    if (text) {
      tasks.push({
        id: `task-${index}`,
        text: text.substring(0, 100), // Limit text length
        completed,
      })
    }
  })

  // Also check for markdown-style checkboxes in text content
  const textContent = doc.body.textContent || ''
  const checkboxRegex = /\[([ xX])\]\s*(.+?)(?=\n|$)/g
  let match
  let mdIndex = 0

  while ((match = checkboxRegex.exec(textContent)) !== null) {
    const isCompleted = match[1].toLowerCase() === 'x'
    const taskText = match[2].trim()

    // Avoid duplicates
    if (!tasks.some(t => t.text === taskText)) {
      tasks.push({
        id: `md-task-${mdIndex++}`,
        text: taskText.substring(0, 100),
        completed: isCompleted,
      })
    }
  }

  return tasks
}

/**
 * DocumentTasks - Display tasks/todos extracted from document content
 *
 * Features:
 * - Extracts checkbox items from HTML
 * - Shows completion status
 * - Displays task count summary
 */
export function DocumentTasks({ content, className }: DocumentTasksProps) {
  const tasks = useMemo(() => extractTasks(content), [content])
  const completedCount = tasks.filter(t => t.completed).length
  const totalCount = tasks.length

  if (tasks.length === 0) {
    return (
      <div className={cn('text-sm text-muted-foreground', className)}>
        <div className="flex items-center gap-2 mb-3">
          <CheckSquare className="h-4 w-4" />
          <span className="font-medium">Tasks</span>
        </div>
        <p className="text-xs italic pl-6">
          No tasks found. Add checkboxes to your document to track tasks.
        </p>
      </div>
    )
  }

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <CheckSquare className="h-4 w-4" />
          <span>Tasks</span>
        </div>
        <span className="text-xs text-muted-foreground">
          {completedCount}/{totalCount}
        </span>
      </div>

      {/* Progress bar */}
      {totalCount > 0 && (
        <div className="h-1.5 bg-muted rounded-full mb-3 overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${(completedCount / totalCount) * 100}%` }}
          />
        </div>
      )}

      <div className="space-y-1">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={cn(
              'flex items-start gap-2 py-1.5 px-2 rounded-md text-sm',
              'transition-colors duration-150',
              task.completed
                ? 'text-muted-foreground'
                : 'text-foreground'
            )}
          >
            {task.completed ? (
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            ) : (
              <Square className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            )}
            <span className={cn(
              'flex-1 line-clamp-2',
              task.completed && 'line-through'
            )}>
              {task.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Get the count of tasks for badge display
 */
export function getTaskCount(content: string): number {
  if (!content || typeof window === 'undefined') return 0
  return extractTasks(content).filter(t => !t.completed).length
}

'use client'

import { useState } from 'react'
import { Download, FileDown, FolderDown, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  exportSingleNote,
  exportNotesAsZip,
  type NoteWithTags
} from '@/lib/export/markdown'
import type { Note, Tag } from '@/lib/database.types'

interface ExportButtonProps {
  // For single note export
  note?: Note
  noteTags?: Tag[]
  // For bulk export
  notes?: Note[]
  noteTagsMap?: Record<string, Tag[]>
  // Mode
  mode?: 'single' | 'bulk' | 'both'
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function ExportButton({
  note,
  noteTags = [],
  notes = [],
  noteTagsMap = {},
  mode = 'both',
  variant = 'outline',
  size = 'sm'
}: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false)

  const handleExportSingle = async () => {
    if (!note) return

    setIsExporting(true)
    try {
      const noteWithTags: NoteWithTags = {
        ...note,
        tags: noteTags
      }
      exportSingleNote(noteWithTags)
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportAll = async () => {
    if (notes.length === 0) return

    setIsExporting(true)
    try {
      const notesWithTags: NoteWithTags[] = notes.map(n => ({
        ...n,
        tags: noteTagsMap[n.id] || []
      }))
      await exportNotesAsZip(notesWithTags)
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setIsExporting(false)
    }
  }

  // Single mode - just show a button
  if (mode === 'single' && note) {
    return (
      <Button
        variant={variant}
        size={size}
        onClick={handleExportSingle}
        disabled={isExporting}
        className="gap-2"
      >
        {isExporting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        <span className="hidden sm:inline">Export</span>
      </Button>
    )
  }

  // Bulk mode - just show a button for all
  if (mode === 'bulk') {
    return (
      <Button
        variant={variant}
        size={size}
        onClick={handleExportAll}
        disabled={isExporting || notes.length === 0}
        className="gap-2"
      >
        {isExporting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FolderDown className="h-4 w-4" />
        )}
        Export All ({notes.length})
      </Button>
    )
  }

  // Both mode - dropdown menu
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} disabled={isExporting} className="gap-2">
          {isExporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {note && (
          <DropdownMenuItem onClick={handleExportSingle}>
            <FileDown className="h-4 w-4 mr-2" />
            Export This Note
          </DropdownMenuItem>
        )}
        {notes.length > 0 && (
          <DropdownMenuItem onClick={handleExportAll}>
            <FolderDown className="h-4 w-4 mr-2" />
            Export All Notes ({notes.length})
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

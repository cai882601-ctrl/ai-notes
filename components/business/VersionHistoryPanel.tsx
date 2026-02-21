'use client'

import { useState, useEffect } from 'react'
import { X, Clock, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface Version {
  id: string
  title: string
  version_number: number
  created_at: string
}

interface VersionHistoryPanelProps {
  noteId: string
  isOpen: boolean
  onClose: () => void
  onRestore: (versionId: string) => void
}

export function VersionHistoryPanel({ noteId, isOpen, onClose, onRestore }: VersionHistoryPanelProps) {
  const [versions, setVersions] = useState<Version[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [restoringId, setRestoringId] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return

    const fetchVersions = async () => {
      setIsLoading(true)
      try {
        const res = await fetch(`/api/notes/${noteId}/versions`)
        if (res.ok) {
          const data = await res.json()
          setVersions(data.versions || [])
        }
      } catch (error) {
        console.error('Failed to fetch versions:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchVersions()
  }, [noteId, isOpen])

  const handleRestore = async (versionId: string) => {
    setRestoringId(versionId)
    try {
      onRestore(versionId)
    } finally {
      setRestoringId(null)
    }
  }

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Panel */}
      <div
        className={cn(
          'fixed right-0 top-14 h-[calc(100vh-56px)] w-80 z-50',
          'bg-[color:var(--craft-bg-card)] border-l border-[var(--craft-border)]',
          'shadow-[-4px_0_24px_rgba(0,0,0,0.08)]',
          'transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--craft-border)]">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-craft-secondary" />
            <h3 className="font-medium text-sm text-craft-primary">Version History</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-craft-hover transition-colors"
            aria-label="Close version history"
          >
            <X className="h-4 w-4 text-craft-muted" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto h-[calc(100%-49px)] p-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-lg bg-craft-hover animate-pulse" />
              ))}
            </div>
          ) : versions.length === 0 ? (
            <div className="text-center py-8 text-craft-muted text-sm">
              <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No versions yet</p>
              <p className="text-xs mt-1">Versions are created automatically as you edit</p>
            </div>
          ) : (
            <div className="space-y-2">
              {versions.map((version) => (
                <div
                  key={version.id}
                  className="p-3 rounded-lg border border-[var(--craft-border)] hover:bg-craft-hover transition-colors group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-craft-primary truncate">
                        v{version.version_number}
                      </p>
                      <p className="text-xs text-craft-muted mt-0.5">
                        {formatDistanceToNow(new Date(version.created_at), { addSuffix: true })}
                      </p>
                      <p className="text-xs text-craft-secondary mt-0.5 truncate">
                        {version.title || 'Untitled'}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRestore(version.id)}
                      disabled={restoringId === version.id}
                      className="opacity-0 group-hover:opacity-100 transition-opacity h-7 px-2"
                    >
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Restore
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

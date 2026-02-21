'use client'

import { useState, useRef } from 'react'
import { Upload, FileUp, FolderUp, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { parseMarkdownFile, importFromZip } from '@/lib/export/markdown'

interface ImportButtonProps {
  onImport: (notes: Array<{ title: string; content: string; tags: string[] }>) => Promise<void>
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

interface ImportResult {
  success: number
  failed: number
  total: number
}

export function ImportButton({
  onImport,
  variant = 'outline',
  size = 'sm'
}: ImportButtonProps) {
  const [isImporting, setIsImporting] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const zipInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsImporting(true)
    const notesToImport: Array<{ title: string; content: string; tags: string[] }> = []

    try {
      for (const file of Array.from(files)) {
        if (file.name.endsWith('.md')) {
          const content = await file.text()
          const parsed = parseMarkdownFile(content)
          notesToImport.push(parsed)
        }
      }

      if (notesToImport.length > 0) {
        await onImport(notesToImport)
        setImportResult({
          success: notesToImport.length,
          failed: 0,
          total: notesToImport.length
        })
        setShowResult(true)
      }
    } catch (error) {
      console.error('Import failed:', error)
      setImportResult({
        success: 0,
        failed: files.length,
        total: files.length
      })
      setShowResult(true)
    } finally {
      setIsImporting(false)
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleZipSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsImporting(true)

    try {
      const notes = await importFromZip(file)

      if (notes.length > 0) {
        await onImport(notes)
        setImportResult({
          success: notes.length,
          failed: 0,
          total: notes.length
        })
        setShowResult(true)
      }
    } catch (error) {
      console.error('Import failed:', error)
      setImportResult({
        success: 0,
        failed: 1,
        total: 1
      })
      setShowResult(true)
    } finally {
      setIsImporting(false)
      // Reset input
      if (zipInputRef.current) {
        zipInputRef.current.value = ''
      }
    }
  }

  return (
    <>
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".md"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />
      <input
        ref={zipInputRef}
        type="file"
        accept=".zip"
        onChange={handleZipSelect}
        className="hidden"
      />

      {/* Import button with dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant={variant} size={size} disabled={isImporting} className="gap-2">
            {isImporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Import
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
            <FileUp className="h-4 w-4 mr-2" />
            Import Markdown (.md)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => zipInputRef.current?.click()}>
            <FolderUp className="h-4 w-4 mr-2" />
            Import ZIP Archive
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Import result dialog */}
      <Dialog open={showResult} onOpenChange={setShowResult}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {importResult && importResult.failed === 0 ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  Import Successful
                </>
              ) : (
                <>
                  <AlertCircle className="h-5 w-5 text-yellow-500" />
                  Import Completed
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {importResult && (
                <>
                  Successfully imported {importResult.success} of {importResult.total} notes.
                  {importResult.failed > 0 && (
                    <span className="block mt-1 text-destructive">
                      {importResult.failed} notes failed to import.
                    </span>
                  )}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setShowResult(false)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

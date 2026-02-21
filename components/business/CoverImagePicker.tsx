'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Link2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

interface CoverImagePickerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (url: string) => void
}

// Curated Unsplash images for quick selection
const PRESET_IMAGES = [
  { id: 'gradient-1', url: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=800&q=80', label: 'Purple Gradient' },
  { id: 'gradient-2', url: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=800&q=80', label: 'Blue Gradient' },
  { id: 'nature-1', url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80', label: 'Mountains' },
  { id: 'nature-2', url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80', label: 'Forest' },
  { id: 'abstract-1', url: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=800&q=80', label: 'Abstract' },
  { id: 'abstract-2', url: 'https://images.unsplash.com/photo-1550684376-efcbd6e3f031?w=800&q=80', label: 'Waves' },
  { id: 'minimal-1', url: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=800&q=80', label: 'Minimal' },
  { id: 'minimal-2', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80', label: 'Clean' },
  { id: 'space-1', url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=800&q=80', label: 'Galaxy' },
  { id: 'space-2', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80', label: 'Stars' },
  { id: 'ocean-1', url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800&q=80', label: 'Ocean' },
  { id: 'city-1', url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80', label: 'City' },
]

export function CoverImagePicker({ open, onOpenChange, onSelect }: CoverImagePickerProps) {
  const [customUrl, setCustomUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCustomUrlSubmit = async () => {
    if (!customUrl.trim()) return

    setIsLoading(true)
    setError(null)

    try {
      // Validate the URL by trying to load the image
      const img = document.createElement('img')
      img.crossOrigin = 'anonymous'

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = () => reject(new Error('Failed to load image'))
        img.src = customUrl
      })

      onSelect(customUrl)
      setCustomUrl('')
    } catch {
      setError('Invalid image URL. Please check and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePresetSelect = (url: string) => {
    onSelect(url)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Choose cover image</DialogTitle>
          <DialogDescription>
            Select a cover image from the gallery or paste a custom URL
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Custom URL input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Link from URL
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={customUrl}
                  onChange={(e) => {
                    setCustomUrl(e.target.value)
                    setError(null)
                  }}
                  placeholder="Paste image URL..."
                  className="pl-9"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleCustomUrlSubmit()
                    }
                  }}
                />
              </div>
              <Button
                onClick={handleCustomUrlSubmit}
                disabled={!customUrl.trim() || isLoading}
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Add'}
              </Button>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          {/* Preset images */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Gallery
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {PRESET_IMAGES.map((image) => (
                <button
                  key={image.id}
                  onClick={() => handlePresetSelect(image.url)}
                  className={cn(
                    'relative aspect-video rounded-lg overflow-hidden',
                    'ring-2 ring-transparent hover:ring-primary',
                    'transition-all duration-150 focus:outline-none focus:ring-primary'
                  )}
                  title={image.label}
                >
                  <Image
                    src={image.url}
                    alt={image.label}
                    fill
                    className="object-cover"
                    sizes="150px"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Attribution */}
          <p className="text-xs text-muted-foreground text-center">
            Images from{' '}
            <a
              href="https://unsplash.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              Unsplash
            </a>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

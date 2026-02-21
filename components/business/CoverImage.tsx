'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ImagePlus, X, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { CoverImagePicker } from './CoverImagePicker'

interface CoverImageProps {
  imageUrl: string | null
  onImageChange: (url: string | null) => void
  className?: string
}

export function CoverImage({ imageUrl, onImageChange, className }: CoverImageProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null)
  const isLoading = imageUrl !== loadedUrl

  const handleRemove = () => {
    onImageChange(null)
    setLoadedUrl(null)
  }

  const handleImageSelect = (url: string) => {
    onImageChange(url)
    setLoadedUrl(null)
    setIsPickerOpen(false)
  }

  // If no image, show add button
  if (!imageUrl) {
    return (
      <>
        <button
          onClick={() => setIsPickerOpen(true)}
          className={cn(
            'w-full py-4 flex items-center justify-center gap-2 text-muted-foreground',
            'hover:bg-muted/50 rounded-lg transition-colors border-2 border-dashed border-muted',
            className
          )}
        >
          <ImagePlus className="h-5 w-5" />
          <span className="text-sm font-medium">Add cover image</span>
        </button>
        <CoverImagePicker
          open={isPickerOpen}
          onOpenChange={setIsPickerOpen}
          onSelect={handleImageSelect}
        />
      </>
    )
  }

  return (
    <>
      <div
        className={cn('relative w-full h-[200px] sm:h-[280px] rounded-lg overflow-hidden', className)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Skeleton placeholder to prevent CLS */}
        {isLoading && (
          <Skeleton className="absolute inset-0 w-full h-full" />
        )}
        <Image
          src={imageUrl}
          alt="Note cover"
          fill
          className={cn('object-cover transition-opacity duration-300', isLoading ? 'opacity-0' : 'opacity-100')}
          sizes="(max-width: 768px) 100vw, 800px"
          priority
          onLoad={() => setLoadedUrl(imageUrl)}
          onError={() => setLoadedUrl(imageUrl)}
        />

        {/* Gradient overlay for better visibility of controls */}
        <div
          className={cn(
            'absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent',
            'transition-opacity duration-200',
            isHovered ? 'opacity-100' : 'opacity-0'
          )}
        />

        {/* Hover controls */}
        <div
          className={cn(
            'absolute bottom-3 right-3 flex items-center gap-2',
            'transition-opacity duration-200',
            isHovered ? 'opacity-100' : 'opacity-0'
          )}
        >
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsPickerOpen(true)}
            className="h-8 gap-1.5 bg-[color:var(--craft-bg-card)]/90 hover:bg-craft-hover text-craft-primary"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Change
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRemove}
            className="h-8 gap-1.5 bg-[color:var(--craft-bg-card)]/90 hover:bg-craft-hover text-craft-primary"
          >
            <X className="h-3.5 w-3.5" />
            Remove
          </Button>
        </div>
      </div>

      <CoverImagePicker
        open={isPickerOpen}
        onOpenChange={setIsPickerOpen}
        onSelect={handleImageSelect}
      />
    </>
  )
}

'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { cn } from '@/lib/utils'
import { useMobileViewport } from '@/lib/hooks/use-touch-device'
import type {
  NoteStyleConfig,
  BackdropConfig,
  BackdropSolidColor,
  BackdropTexture,
  BackdropPresetImage,
  BackdropPhotoTheme,
  FontFamily,
  DividerStyle,
} from '@/lib/database.types'
import { DEFAULT_BACKDROP_CONFIG } from '@/lib/database.types'
import type { Tab, BackdropTab } from './style-sidebar/types'
import { StyleSidebarTabs } from './style-sidebar/StyleSidebarTabs'
import { InsertTab } from './style-sidebar/InsertTab'
import { FormatTab } from './style-sidebar/FormatTab'
import { StyleTab } from './style-sidebar/StyleTab'
import { InfoTab } from './style-sidebar/InfoTab'

interface StyleSidebarProps {
  isOpen: boolean
  onToggle: () => void
  config: NoteStyleConfig
  onChange: (config: NoteStyleConfig) => void
  pageWidth?: 'normal' | 'wide'
  onPageWidthChange?: (width: 'normal' | 'wide') => void
  onCoverImageChange?: (url: string | null) => void
  coverImage?: string | null
  className?: string
}

export function StyleSidebar({
  isOpen,
  onToggle,
  config,
  onChange,
  pageWidth = 'normal',
  onPageWidthChange,
  onCoverImageChange,
  coverImage,
  className,
}: StyleSidebarProps) {
  const isMobile = useMobileViewport()
  const [activeTab, setActiveTab] = useState<Tab>('style')
  const [backdropTab, setBackdropTab] = useState<BackdropTab>(
    (config.backdrop?.type as BackdropTab) || 'solid'
  )
  const [photoPreviewsReady, setPhotoPreviewsReady] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const backdropImageInputRef = useRef<HTMLInputElement>(null)

  const handleEscKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen) {
      onToggle()
    }
  }, [isOpen, onToggle])

  useEffect(() => {
    document.addEventListener('keydown', handleEscKey)
    return () => document.removeEventListener('keydown', handleEscKey)
  }, [handleEscKey])

  useEffect(() => {
    if (backdropTab !== 'photo' || photoPreviewsReady) return
    if (typeof window === 'undefined') return

    const enable = () => setPhotoPreviewsReady(true)
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(enable)
      return () => window.cancelIdleCallback(id)
    }

    const timeout = globalThis.setTimeout(enable, 200)
    return () => globalThis.clearTimeout(timeout)
  }, [backdropTab, photoPreviewsReady])

  const handleBackdropChange = (newBackdrop: Partial<BackdropConfig>) => {
    const currentBackdrop = config.backdrop || DEFAULT_BACKDROP_CONFIG
    onChange({
      ...config,
      backdrop: { ...currentBackdrop, ...newBackdrop },
    })
  }

  const handleSolidColorChange = (solidColor: BackdropSolidColor | string) => {
    handleBackdropChange({ type: 'solid', solidColor })
    setBackdropTab('solid')
  }

  const handleTextureChange = (texture: BackdropTexture) => {
    handleBackdropChange({ type: 'texture', texture })
    setBackdropTab('texture')
  }

  const handlePresetImageChange = (presetImage: BackdropPresetImage) => {
    handleBackdropChange({ type: 'image', presetImage, customImage: undefined })
    setBackdropTab('image')
  }

  const handlePhotoThemeChange = (photoTheme: BackdropPhotoTheme) => {
    handleBackdropChange({ type: 'photo', photoTheme })
    setBackdropTab('photo')
  }

  const handleCustomImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const localUrl = URL.createObjectURL(file)
    handleBackdropChange({ type: 'image', customImage: localUrl, presetImage: undefined })
    setBackdropTab('image')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      if (response.ok) {
        const { url } = await response.json()
        handleBackdropChange({ type: 'image', customImage: url, presetImage: undefined })
        URL.revokeObjectURL(localUrl)
      }
    } catch (error) {
      console.error('Backdrop image upload failed:', error)
    }
  }

  const handleFontChange = (fontFamily: FontFamily) => {
    onChange({ ...config, fontFamily })
  }

  const handleDividerChange = (dividerStyle: DividerStyle) => {
    onChange({ ...config, dividerStyle })
  }

  const handleDocumentColorChange = (documentColor: string) => {
    onChange({ ...config, documentColor })
  }

  const handleTextColorChange = (textColor: string) => {
    onChange({ ...config, textColor })
  }

  const handleReset = () => {
    onChange({
      backdrop: DEFAULT_BACKDROP_CONFIG,
      documentColor: '#FFFFFF',
      textColor: '#1A1C1E',
      fontFamily: 'default',
      dividerStyle: 'line',
    })
    setBackdropTab('solid')
  }

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !onCoverImageChange) return

    const localUrl = URL.createObjectURL(file)
    onCoverImageChange(localUrl)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      if (response.ok) {
        const { url } = await response.json()
        onCoverImageChange(url)
        URL.revokeObjectURL(localUrl)
      }
    } catch (error) {
      console.error('Cover image upload failed:', error)
    }
  }

  const currentBackdrop = config.backdrop || DEFAULT_BACKDROP_CONFIG

  return (
    <>
      {/* Overlay backdrop - always show on mobile when open, hidden on desktop */}
      {isOpen && isMobile && (
        <div
          className="fixed inset-0 z-30 bg-black/20"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleCoverImageUpload}
        className="hidden"
      />
      <input
        ref={backdropImageInputRef}
        type="file"
        accept="image/*"
        onChange={handleCustomImageUpload}
        className="hidden"
      />

      <aside
        className={cn(
          'fixed top-28 right-0 bottom-0 z-40',
          'bg-[color:var(--craft-bg-card)] border-l border-[var(--craft-border)]',
          'transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
          'flex flex-col shadow-xl',
          // Mobile: full width overlay, Desktop: fixed 320px
          isMobile ? 'w-[85vw] max-w-[320px]' : 'w-[320px]',
          !isOpen && 'translate-x-full',
          className
        )}
      >
        <StyleSidebarTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onClose={onToggle}
        />

        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5 space-y-6 sidebar-scroll">
          {activeTab === 'insert' && <InsertTab />}
          {activeTab === 'format' && <FormatTab />}
          {activeTab === 'style' && (
            <StyleTab
              config={config}
              currentBackdrop={currentBackdrop}
              backdropTab={backdropTab}
              onBackdropTabChange={setBackdropTab}
              photoPreviewsReady={photoPreviewsReady}
              onReset={handleReset}
              onSolidColorChange={handleSolidColorChange}
              onTextureChange={handleTextureChange}
              onPresetImageChange={handlePresetImageChange}
              onPhotoThemeChange={handlePhotoThemeChange}
              onDocumentColorChange={handleDocumentColorChange}
              onTextColorChange={handleTextColorChange}
              onDividerChange={handleDividerChange}
              onFontChange={handleFontChange}
              pageWidth={pageWidth}
              onPageWidthChange={onPageWidthChange}
              onCoverImageChange={onCoverImageChange}
              coverImage={coverImage}
              fileInputRef={fileInputRef}
              backdropImageInputRef={backdropImageInputRef}
            />
          )}
          {activeTab === 'info' && <InfoTab />}
        </div>

        <div className="px-4 py-3 border-t border-[var(--craft-border)] bg-[color:var(--craft-bg-secondary)]">
          <p className="text-[10px] text-craft-muted text-center">
            Press <kbd className="px-1.5 py-0.5 bg-[color:var(--craft-bg-card)] rounded text-[9px] font-mono">ESC</kbd> to close
          </p>
        </div>
      </aside>
    </>
  )
}

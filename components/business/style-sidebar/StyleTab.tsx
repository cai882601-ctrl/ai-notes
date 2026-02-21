import type { RefObject } from 'react'
import { Check, LayoutGrid, Minus, Plus, RotateCw, Upload, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { NoteStyleConfig, BackdropConfig, BackdropSolidColor, BackdropTexture, BackdropPresetImage, BackdropPhotoTheme, FontFamily, DividerStyle } from '@/lib/database.types'
import type { BackdropTab } from './types'
import {
  SOLID_COLORS,
  TEXTURE_STYLES,
  TEXTURES,
  IMAGE_STYLES,
  PRESET_IMAGES,
  PHOTO_THEMES,
  PHOTO_STYLES,
  DOCUMENT_COLORS,
  TEXT_COLORS,
  DIVIDER_STYLES,
  FONT_FAMILIES,
} from './constants'
import { BackdropPreview } from './BackdropPreview'
import { ColorPicker } from './ColorPicker'
import { Switch } from '@/components/ui/switch'

interface StyleTabProps {
  config: NoteStyleConfig
  currentBackdrop: BackdropConfig
  backdropTab: BackdropTab
  onBackdropTabChange: (tab: BackdropTab) => void
  photoPreviewsReady: boolean
  onReset: () => void
  onSolidColorChange: (solidColor: BackdropSolidColor | string) => void
  onTextureChange: (texture: BackdropTexture) => void
  onPresetImageChange: (presetImage: BackdropPresetImage) => void
  onPhotoThemeChange: (photoTheme: BackdropPhotoTheme) => void
  onDocumentColorChange: (color: string) => void
  onTextColorChange: (color: string) => void
  onDividerChange: (dividerStyle: DividerStyle) => void
  onFontChange: (fontFamily: FontFamily) => void
  pageWidth: 'normal' | 'wide'
  onPageWidthChange?: (width: 'normal' | 'wide') => void
  onCoverImageChange?: (url: string | null) => void
  coverImage?: string | null
  fileInputRef: RefObject<HTMLInputElement | null>
  backdropImageInputRef: RefObject<HTMLInputElement | null>
}

export function StyleTab({
  config,
  currentBackdrop,
  backdropTab,
  onBackdropTabChange,
  photoPreviewsReady,
  onReset,
  onSolidColorChange,
  onTextureChange,
  onPresetImageChange,
  onPhotoThemeChange,
  onDocumentColorChange,
  onTextColorChange,
  onDividerChange,
  onFontChange,
  pageWidth,
  onPageWidthChange,
  onCoverImageChange,
  coverImage,
  fileInputRef,
  backdropImageInputRef,
}: StyleTabProps) {
  return (
    <>
      <BackdropPreview
        backdrop={currentBackdrop}
        documentColor={config.documentColor || '#FFFFFF'}
      />

      <div className="flex gap-2">
        <button
          className="flex-1 flex items-center justify-center gap-2 h-10 rounded-xl text-[13px] font-medium border border-[var(--craft-border)] text-craft-primary bg-[color:var(--craft-bg-card)] hover:bg-craft-hover shadow-sm transition-all hover:shadow-md"
          onClick={onReset}
        >
          <RotateCw className="w-4 h-4 opacity-60" />
          Reset
        </button>
        <button
          className="flex-1 flex items-center justify-center gap-2 h-10 rounded-xl text-[13px] font-medium border border-[var(--craft-border)] text-craft-primary bg-[color:var(--craft-bg-card)] hover:bg-craft-hover shadow-sm transition-all hover:shadow-md"
        >
          <LayoutGrid className="w-4 h-4 opacity-60" />
          All Styles
        </button>
      </div>

      <section className="space-y-4">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Backdrop
        </h4>

        <div className="flex bg-[color:var(--craft-bg-secondary)] p-1 rounded-xl">
          {(['solid', 'texture', 'image', 'photo'] as BackdropTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => onBackdropTabChange(tab)}
              className={cn(
                'flex-1 py-2 rounded-lg text-[12px] font-medium transition-all duration-200 capitalize',
                backdropTab === tab
                  ? 'bg-[color:var(--craft-bg-card)] shadow-sm text-craft-primary'
                  : 'text-craft-secondary hover:text-craft-primary'
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {backdropTab === 'solid' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {SOLID_COLORS.map((color) => {
                const isSelected = currentBackdrop.type === 'solid' &&
                  currentBackdrop.solidColor === color.value
                return (
                  <button
                    key={color.value}
                    onClick={() => onSolidColorChange(color.value)}
                    className={cn(
                      'w-10 h-10 rounded-xl transition-all duration-200',
                      'border-2 hover:scale-105 shadow-sm',
                      color.className,
                      isSelected
                        ? 'border-[var(--craft-accent)] ring-2 ring-[var(--craft-accent)]/20'
                        : 'border-[var(--craft-border)]/80'
                    )}
                    title={color.label}
                  >
                    {color.value === 'default' && (
                      <Minus className="w-4 h-4 mx-auto text-craft-muted" />
                    )}
                    {isSelected && color.value !== 'default' && (
                      <Check className="w-4 h-4 mx-auto text-[color:var(--craft-accent)]" />
                    )}
                  </button>
                )
              })}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[var(--craft-border)]">
              <label className="text-[13px] text-craft-secondary font-medium">Custom</label>
              <ColorPicker
                color={
                  typeof currentBackdrop.solidColor === 'string' &&
                    currentBackdrop.solidColor.startsWith('#')
                    ? currentBackdrop.solidColor
                    : '#F8FAFC'
                }
                onChange={(c) => onSolidColorChange(c)}
                presets={['#F8FAFC', '#FEF3C7', '#DBEAFE', '#FCE7F3', '#D1FAE5', '#E0E7FF']}
                label="Custom Color"
              />
            </div>
          </div>
        )}

        {backdropTab === 'texture' && (
          <div className="grid grid-cols-5 gap-2">
            {TEXTURES.map((texture) => {
              const isSelected = currentBackdrop.type === 'texture' &&
                currentBackdrop.texture === texture.value
              return (
                <button
                  key={texture.value}
                  onClick={() => onTextureChange(texture.value)}
                  className={cn(
                    'aspect-square rounded-xl transition-all duration-200 flex flex-col items-end justify-end p-1.5 overflow-hidden',
                    'border-2 hover:scale-105',
                    isSelected
                      ? 'border-[var(--craft-accent)] ring-2 ring-[var(--craft-accent)]/20'
                      : 'border-[var(--craft-border)]/80'
                  )}
                  style={TEXTURE_STYLES[texture.value]}
                  title={texture.label}
                >
                  <span className="text-[8px] font-semibold text-craft-secondary bg-[color:var(--craft-bg-card)]/70 px-1 rounded backdrop-blur-sm">
                    {texture.label}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {backdropTab === 'image' && (
          <div className="grid grid-cols-3 gap-2">
            {PRESET_IMAGES.map((image) => {
              const isSelected = currentBackdrop.type === 'image' &&
                currentBackdrop.presetImage === image.value &&
                !currentBackdrop.customImage
              return (
                <button
                  key={image.value}
                  onClick={() => onPresetImageChange(image.value)}
                  className={cn(
                    'aspect-[4/3] rounded-xl transition-all duration-200 flex items-end justify-center pb-1.5 overflow-hidden',
                    'border-2 hover:scale-105',
                    isSelected
                      ? 'border-[var(--craft-accent)] ring-2 ring-[var(--craft-accent)]/20'
                      : 'border-[var(--craft-border)]/80'
                  )}
                  style={IMAGE_STYLES[image.value]}
                  title={image.label}
                >
                  <span className="text-[8px] font-semibold text-white/90 bg-black/30 px-1.5 py-0.5 rounded backdrop-blur-sm">
                    {image.label}
                  </span>
                </button>
              )
            })}
            <button
              onClick={() => backdropImageInputRef.current?.click()}
              className={cn(
                'aspect-[4/3] rounded-xl transition-all duration-200 flex flex-col items-center justify-center gap-1 relative overflow-hidden',
                'border-2 border-dashed hover:scale-105 hover:border-[var(--craft-accent)]',
                currentBackdrop.customImage
                  ? 'border-[var(--craft-accent)] ring-2 ring-[var(--craft-accent)]/20'
                  : 'border-[var(--craft-border)]'
              )}
              style={currentBackdrop.customImage ? {
                backgroundImage: `url(${currentBackdrop.customImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              } : {}}
              title="Upload Image"
            >
              {!currentBackdrop.customImage && (
                <>
                  <Upload className="w-5 h-5 text-craft-muted" />
                  <span className="text-[9px] font-medium text-craft-secondary">Upload</span>
                </>
              )}
              {currentBackdrop.customImage && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity">
                  <Check className="w-5 h-5 text-white" />
                </div>
              )}
            </button>
          </div>
        )}

        {backdropTab === 'photo' && (
          <div className="grid grid-cols-3 gap-2">
            {PHOTO_THEMES.map((theme) => {
              const isSelected = currentBackdrop.type === 'photo' &&
                currentBackdrop.photoTheme === theme.value
              return (
                <button
                  key={theme.value}
                  onClick={() => onPhotoThemeChange(theme.value)}
                  className={cn(
                    'aspect-[4/3] rounded-xl transition-all duration-200 flex items-end justify-center pb-1.5 overflow-hidden',
                    'border-2 hover:scale-105',
                    isSelected
                      ? 'border-[var(--craft-accent)] ring-2 ring-[var(--craft-accent)]/20'
                      : 'border-[var(--craft-border)]/80'
                  )}
                  style={photoPreviewsReady ? PHOTO_STYLES[theme.value] : { backgroundColor: 'var(--craft-bg-secondary)' }}
                  title={theme.label}
                >
                  <span className={cn(
                    'text-[8px] font-semibold px-1.5 py-0.5 rounded backdrop-blur-sm',
                    theme.value === 'night-sky'
                      ? 'text-white/90 bg-[color:var(--craft-bg-card)]/20'
                      : 'text-craft-secondary bg-[color:var(--craft-bg-card)]/60'
                  )}>
                    {theme.label}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      <section className="space-y-4 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Document
        </h4>

        <div className="flex items-center justify-between">
          <label className="text-[13px] text-craft-secondary font-medium">Card Color</label>
          <ColorPicker
            color={config.documentColor || '#FFFFFF'}
            onChange={onDocumentColorChange}
            presets={DOCUMENT_COLORS}
            label="Card Color"
          />
        </div>

        <div className="flex items-center justify-between">
          <label className="text-[13px] text-craft-secondary font-medium">Text Color</label>
          <ColorPicker
            color={config.textColor || '#1A1C1E'}
            onChange={onTextColorChange}
            presets={TEXT_COLORS}
            label="Text Color"
          />
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Cover
        </h4>
        <div className="flex items-center justify-between">
          <label className="text-[13px] text-craft-secondary font-medium">Cover Image</label>
          {coverImage ? (
            <div className="flex items-center gap-2">
              <div
                className="w-10 h-7 rounded-lg border border-[var(--craft-border)] bg-cover bg-center"
                style={{ backgroundImage: `url(${coverImage})` }}
              />
              <button
                onClick={() => onCoverImageChange?.(null)}
                className="p-1.5 rounded-lg hover:bg-craft-hover text-craft-muted hover:text-red-500 transition-colors"
                title="Remove cover"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-craft-hover text-craft-muted hover:text-craft-secondary transition-colors border border-dashed border-[var(--craft-border)] hover:border-[var(--craft-accent)]"
              title="Add cover image"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Separator Style
        </h4>
        <div className="flex bg-[color:var(--craft-bg-secondary)] p-1 rounded-xl">
          {DIVIDER_STYLES.map((style) => (
            <button
              key={style.value}
              onClick={() => onDividerChange(style.value)}
              className={cn(
                'flex-1 py-2 rounded-lg text-[13px] font-medium transition-all duration-200',
                config.dividerStyle === style.value
                  ? 'bg-[color:var(--craft-bg-card)] shadow-sm text-craft-primary'
                  : 'text-craft-secondary hover:text-craft-primary'
              )}
            >
              {style.label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Font
        </h4>
        <div className="flex gap-2">
          {FONT_FAMILIES.map((font) => (
            <button
              key={font.value}
              onClick={() => onFontChange(font.value)}
              className={cn(
                'flex-1 py-2.5 rounded-full border text-[13px] font-medium transition-all duration-200',
                config.fontFamily === font.value
                  ? 'bg-[color:var(--craft-accent)] border-[var(--craft-accent)] text-white shadow-md'
                  : 'bg-[color:var(--craft-bg-card)] border-[var(--craft-border)] text-craft-secondary hover:border-[var(--craft-accent)] hover:shadow-sm'
              )}
            >
              <span className={font.className}>{font.preview}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Advanced
        </h4>
        <div className="flex items-center justify-between py-1">
          <label className="text-[13px] text-craft-secondary font-medium">Wide Page</label>
          <Switch
            checked={pageWidth === 'wide'}
            onCheckedChange={(checked) => onPageWidthChange?.(checked ? 'wide' : 'normal')}
          />
        </div>
      </section>
    </>
  )
}

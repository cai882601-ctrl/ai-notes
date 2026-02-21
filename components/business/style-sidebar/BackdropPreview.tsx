import type { CSSProperties } from 'react'
import type { BackdropConfig } from '@/lib/database.types'
import { IMAGE_STYLES, PHOTO_STYLES, SOLID_PREVIEW_STYLES, TEXTURE_STYLES } from './constants'

export function BackdropPreview({ backdrop, documentColor }: { backdrop: BackdropConfig; documentColor: string }) {
  const getPreviewStyle = (): CSSProperties => {
    if (backdrop.type === 'solid') {
      const color = backdrop.solidColor || 'default'
      if (typeof color === 'string' && color.startsWith('#')) {
        return { background: color }
      }
      return SOLID_PREVIEW_STYLES[color] || SOLID_PREVIEW_STYLES.default
    }
    if (backdrop.type === 'texture') {
      const texture = backdrop.texture || 'paper'
      return TEXTURE_STYLES[texture] || TEXTURE_STYLES.paper
    }
    if (backdrop.type === 'image') {
      if (backdrop.customImage) {
        return {
          backgroundImage: `url(${backdrop.customImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
      }
      const preset = backdrop.presetImage || 'gradient-mesh'
      return IMAGE_STYLES[preset] || IMAGE_STYLES['gradient-mesh']
    }
    if (backdrop.type === 'photo') {
      const theme = backdrop.photoTheme || 'winter-forest'
      return PHOTO_STYLES[theme] || PHOTO_STYLES['winter-forest']
    }
    return SOLID_PREVIEW_STYLES.default
  }

  return (
    <div
      className="w-full aspect-[252/136] rounded-xl overflow-hidden relative shadow-sm border border-[var(--craft-border)]"
      style={getPreviewStyle()}
    >
      <div
        className="absolute inset-3 rounded-lg p-3 flex flex-col gap-2 shadow-sm"
        style={{ backgroundColor: documentColor, opacity: 0.95 }}
      >
        <div className="w-1/2 h-2 rounded-full bg-[var(--craft-border)]/60" />
        <div className="w-full h-2 rounded-full bg-[var(--craft-border)]/40" />
        <div className="w-3/4 h-2 rounded-full bg-[var(--craft-border)]/50" />
        <div className="w-2/3 h-2 rounded-full bg-[var(--craft-border)]/40" />
      </div>
    </div>
  )
}

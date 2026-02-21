import type { CSSProperties } from 'react'
import type {
  BackdropSolidColor,
  BackdropTexture,
  BackdropPresetImage,
  BackdropPhotoTheme,
  FontFamily,
  DividerStyle,
} from '@/lib/database.types'

export const SOLID_COLORS: { value: BackdropSolidColor; label: string; className: string }[] = [
  { value: 'default', label: 'Default', className: 'bg-gradient-to-b from-gray-50 to-white' },
  { value: 'sky', label: 'Sky', className: 'bg-gradient-to-b from-blue-100 to-blue-50' },
  { value: 'lavender', label: 'Lavender', className: 'bg-gradient-to-b from-purple-100 to-purple-50' },
  { value: 'mint', label: 'Mint', className: 'bg-gradient-to-b from-green-100 to-green-50' },
  { value: 'sand', label: 'Sand', className: 'bg-gradient-to-b from-amber-100 to-amber-50' },
  { value: 'rose', label: 'Rose', className: 'bg-gradient-to-b from-pink-100 to-pink-50' },
]

export const TEXTURE_STYLES: Record<BackdropTexture, CSSProperties> = {
  paper: {
    background: `
      linear-gradient(135deg, #FAFAFA 25%, transparent 25%),
      linear-gradient(225deg, #FAFAFA 25%, transparent 25%),
      linear-gradient(45deg, #FAFAFA 25%, transparent 25%),
      linear-gradient(315deg, #FAFAFA 25%, #F5F5F0 25%)
    `,
    backgroundSize: '4px 4px',
    backgroundColor: '#FAF9F6',
  },
  canvas: {
    background: `
      repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px),
      repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)
    `,
    backgroundColor: '#F8F6F1',
  },
  linen: {
    background: `
      repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(0,0,0,0.02) 2px, rgba(0,0,0,0.02) 4px),
      repeating-linear-gradient(-45deg, transparent, transparent 2px, rgba(0,0,0,0.02) 2px, rgba(0,0,0,0.02) 4px)
    `,
    backgroundColor: '#F5F0E8',
  },
  grain: {
    background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
    backgroundSize: '100px 100px',
    backgroundColor: '#FAFAFA',
    opacity: 0.9,
  },
  marble: {
    background: `
      linear-gradient(135deg, #F8F8F8 0%, #E8E8E8 25%, #F5F5F5 50%, #E0E0E0 75%, #F8F8F8 100%)
    `,
    backgroundSize: '200% 200%',
  },
}

export const TEXTURES: { value: BackdropTexture; label: string }[] = [
  { value: 'paper', label: 'Paper' },
  { value: 'canvas', label: 'Canvas' },
  { value: 'linen', label: 'Linen' },
  { value: 'grain', label: 'Grain' },
  { value: 'marble', label: 'Marble' },
]

export const IMAGE_STYLES: Record<BackdropPresetImage, CSSProperties> = {
  'gradient-mesh': {
    background: `
      radial-gradient(at 40% 20%, hsla(280, 100%, 70%, 0.5) 0px, transparent 50%),
      radial-gradient(at 80% 0%, hsla(189, 100%, 60%, 0.5) 0px, transparent 50%),
      radial-gradient(at 0% 50%, hsla(355, 100%, 70%, 0.4) 0px, transparent 50%),
      radial-gradient(at 80% 50%, hsla(340, 100%, 76%, 0.4) 0px, transparent 50%),
      radial-gradient(at 0% 100%, hsla(22, 100%, 70%, 0.4) 0px, transparent 50%),
      radial-gradient(at 80% 100%, hsla(242, 100%, 70%, 0.4) 0px, transparent 50%),
      linear-gradient(135deg, #667EEA 0%, #764BA2 100%)
    `,
  },
  waves: {
    background: `
      linear-gradient(180deg,
        #E3F2FD 0%,
        #BBDEFB 20%,
        #90CAF9 40%,
        #64B5F6 60%,
        #42A5F5 80%,
        #2196F3 100%
      )
    `,
  },
  clouds: {
    background: `
      radial-gradient(ellipse at 20% 80%, rgba(255,255,255,0.9) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 60%, rgba(255,255,255,0.8) 0%, transparent 40%),
      radial-gradient(ellipse at 40% 40%, rgba(255,255,255,0.7) 0%, transparent 50%),
      linear-gradient(180deg, #87CEEB 0%, #B8D4E8 100%)
    `,
  },
  aurora: {
    background: `
      linear-gradient(135deg,
        #0F2027 0%,
        #203A43 25%,
        #2C5364 50%,
        #0F2027 75%,
        #203A43 100%
      ),
      radial-gradient(ellipse at 50% 0%, rgba(100, 255, 180, 0.3) 0%, transparent 60%),
      radial-gradient(ellipse at 30% 20%, rgba(80, 200, 255, 0.3) 0%, transparent 50%)
    `,
  },
  grid: {
    background: `
      radial-gradient(circle, #CBD5E1 1px, transparent 1px)
    `,
    backgroundSize: '12px 12px',
    backgroundColor: '#F8FAFC',
  },
}

export const PRESET_IMAGES: { value: BackdropPresetImage; label: string }[] = [
  { value: 'gradient-mesh', label: 'Mesh' },
  { value: 'waves', label: 'Waves' },
  { value: 'clouds', label: 'Clouds' },
  { value: 'aurora', label: 'Aurora' },
  { value: 'grid', label: 'Grid' },
]

const buildBackdropImageSet = (name: string) =>
  `image-set(url("/backdrops/${name}.avif") type("image/avif") 1x, url("/backdrops/${name}.webp") type("image/webp") 1x, url("/backdrops/${name}.png") type("image/png") 1x)`

export const PHOTO_STYLES: Record<BackdropPhotoTheme, CSSProperties> = {
  'winter-forest': {
    backgroundImage: buildBackdropImageSet('winter-forest'),
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  },
  'ocean-sunset': {
    backgroundImage: buildBackdropImageSet('ocean-sunset'),
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  },
  'mountain-mist': {
    backgroundImage: buildBackdropImageSet('mountain-mist'),
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  },
  'spring-garden': {
    backgroundImage: buildBackdropImageSet('spring-garden'),
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  },
  'night-sky': {
    backgroundImage: buildBackdropImageSet('night-sky'),
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  },
}

export const PHOTO_THEMES: { value: BackdropPhotoTheme; label: string }[] = [
  { value: 'winter-forest', label: 'Winter' },
  { value: 'ocean-sunset', label: 'Sunset' },
  { value: 'mountain-mist', label: 'Mountain' },
  { value: 'spring-garden', label: 'Garden' },
  { value: 'night-sky', label: 'Night' },
]

export const FONT_FAMILIES: { value: FontFamily; label: string; preview: string; className: string }[] = [
  { value: 'default', label: 'Default', preview: 'Aa', className: 'font-sans' },
  { value: 'serif', label: 'Serif', preview: 'Ss', className: 'font-serif' },
  { value: 'mono', label: 'Mono', preview: '00', className: 'font-mono' },
  { value: 'round', label: 'Round', preview: 'Rr', className: 'doc-font-round' },
]

export const DIVIDER_STYLES: { value: DividerStyle; label: string }[] = [
  { value: 'line', label: 'Line' },
  { value: 'washi', label: 'Washi' },
  { value: 'doodle', label: 'Doodle' },
]

export const DOCUMENT_COLORS = [
  '#FFFFFF', '#F8F9FA', '#FFF8E1', '#E8F5E9', '#E3F2FD', '#F3E5F5',
]

export const TEXT_COLORS = [
  '#1A1C1E', '#374151', '#6B7280', '#92400E', '#1E40AF', '#7C3AED',
]

export const SOLID_PREVIEW_STYLES: Record<string, CSSProperties> = {
  default: { background: 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)' },
  sky: { background: 'linear-gradient(180deg, #E3F2FD 0%, #F0F7FF 100%)' },
  lavender: { background: 'linear-gradient(180deg, #EDE9FE 0%, #F5F3FF 100%)' },
  mint: { background: 'linear-gradient(180deg, #D1FAE5 0%, #ECFDF5 100%)' },
  sand: { background: 'linear-gradient(180deg, #FEF3C7 0%, #FFFBEB 100%)' },
  rose: { background: 'linear-gradient(180deg, #FCE7F3 0%, #FDF2F8 100%)' },
}

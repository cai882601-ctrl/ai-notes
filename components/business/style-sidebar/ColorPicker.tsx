'use client'

import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ColorPickerProps {
  color: string
  onChange: (color: string) => void
  presets: string[]
  label: string
}

export function ColorPicker({
  color,
  onChange,
  presets,
  label,
}: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [customColor, setCustomColor] = useState(color)
  const popoverRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  return (
    <div className="relative" ref={popoverRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-6 h-6 rounded-lg border-2 transition-all duration-200',
          'hover:scale-110 shadow-sm',
          isOpen ? 'border-[var(--craft-accent)] ring-2 ring-[var(--craft-accent)]/20' : 'border-[var(--craft-border)]'
        )}
        style={{ backgroundColor: color }}
        title={label}
      />

      {isOpen && (
        <div className="absolute right-0 top-8 z-50 bg-[color:var(--craft-bg-card)] rounded-xl shadow-xl border border-[var(--craft-border)] p-3 w-48 animate-in fade-in zoom-in-95 duration-150">
          <p className="text-[10px] font-semibold text-craft-muted uppercase tracking-wider mb-2">
            {label}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {presets.map((presetColor) => (
              <button
                key={presetColor}
                onClick={() => {
                  onChange(presetColor)
                  setCustomColor(presetColor)
                }}
                className={cn(
                  'w-7 h-7 rounded-lg border-2 transition-all',
                  'hover:scale-110',
                  color === presetColor
                    ? 'border-[var(--craft-accent)] ring-2 ring-[var(--craft-accent)]/20'
                    : 'border-[var(--craft-border)]'
                )}
                style={{ backgroundColor: presetColor }}
              >
                {color === presetColor && (
                  <Check className="w-3 h-3 mx-auto text-craft-secondary" />
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-[var(--craft-border)]">
            <input
              type="color"
              value={customColor}
              onChange={(e) => {
                setCustomColor(e.target.value)
                onChange(e.target.value)
              }}
              className="w-8 h-8 rounded cursor-pointer border-0"
            />
            <input
              type="text"
              value={customColor}
              onChange={(e) => {
                const val = e.target.value
                setCustomColor(val)
                if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                  onChange(val)
                }
              }}
              className="flex-1 text-xs font-mono px-2 py-1.5 rounded-lg border border-[var(--craft-border)] focus:outline-none focus:border-[var(--craft-accent)]"
              placeholder="#FFFFFF"
            />
          </div>
        </div>
      )}
    </div>
  )
}

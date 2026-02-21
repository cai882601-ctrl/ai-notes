'use client'

import { createContext, useContext, useState, useCallback, ReactNode, CSSProperties } from 'react'
import type { EditorHeaderProps } from '@/components/layout/Header'

interface HeaderContextType {
  editorProps: EditorHeaderProps | null
  setEditorProps: (props: EditorHeaderProps | null) => void
  isSidebarOpen: boolean
  setIsSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  // Backdrop style for Craft-style layout (page sets this, layout renders it)
  backdropStyle: CSSProperties | null
  setBackdropStyle: (style: CSSProperties | null) => void
}

const HeaderContext = createContext<HeaderContextType | null>(null)

export function HeaderProvider({ children }: { children: ReactNode }) {
  const [editorProps, setEditorProps] = useState<EditorHeaderProps | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [backdropStyle, setBackdropStyle] = useState<CSSProperties | null>(null)

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev)
  }, [])

  return (
    <HeaderContext.Provider value={{
      editorProps,
      setEditorProps,
      isSidebarOpen,
      setIsSidebarOpen,
      toggleSidebar,
      backdropStyle,
      setBackdropStyle
    }}>
      {children}
    </HeaderContext.Provider>
  )
}

export function useHeaderContext() {
  const context = useContext(HeaderContext)
  if (!context) {
    throw new Error('useHeaderContext must be used within a HeaderProvider')
  }
  return context
}

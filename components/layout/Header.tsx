'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LogOut,
  Settings,
  User,
  PanelLeft,
  LayoutGrid,
  Star,
  Share2,
  MoreHorizontal,
  Check,
  Loader2,
  Download,
  Copy,
  Trash2,
  Link2,
  Mail,
  Globe,
  Lock,
  Bell,
  BellOff,
  HelpCircle,
  Menu,
  X,
  Clock,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useAuthStore } from '@/lib/store/auth-store'
import { cn } from '@/lib/utils'

const navLinks = [
  { label: 'Product', href: '#features' },
  { label: 'Use Cases', href: '#use-cases' },
  { label: 'Pricing', href: '#pricing' },
]

// Editor-specific props for unified header
export interface EditorHeaderProps {
  title?: string
  breadcrumbs?: Array<{ id: string; title: string }>
  onTitleChange?: (title: string) => void
  isSaving?: boolean
  hasUnsavedChanges?: boolean
  lastSaved?: Date | null
  isStarred?: boolean
  onStarToggle?: () => void
  onStyleToggle?: () => void
  onExport?: () => void
  onDuplicate?: () => void
  onDelete?: () => void
  onCreateChild?: () => void
  shareAccess?: 'private' | 'link' | 'public'
  onShareAccessChange?: (access: 'private' | 'link' | 'public') => void
  onCopyLink?: () => void
  onEmailShare?: () => void
  notificationsEnabled?: boolean
  onToggleNotifications?: () => void
  onVersionHistory?: () => void
}

// Props for sidebar toggle (passed from layout)
export interface HeaderProps {
  editorProps?: EditorHeaderProps
  onToggleSidebar?: () => void
  isSidebarOpen?: boolean
}

function SaveStatus({ editorProps }: { editorProps?: EditorHeaderProps }) {
  if (!editorProps) return null
  if (editorProps.isSaving) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-craft-muted">
        <Loader2 className="h-3 w-3 animate-spin" />
        <span className="hidden sm:inline">Saving</span>
      </span>
    )
  }
  if (editorProps.hasUnsavedChanges) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-amber-500">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        <span className="hidden sm:inline">Editing</span>
      </span>
    )
  }
  if (editorProps.lastSaved) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-[color:var(--craft-accent)]">
        <Check className="h-3 w-3" />
        <span className="hidden sm:inline">Saved</span>
      </span>
    )
  }
  return null
}

export function Header({ editorProps, onToggleSidebar, isSidebarOpen = true }: HeaderProps = {}) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, profile, isAuthenticated, isLoading, signOut } = useAuthStore()

  // Editor state
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [editTitle, setEditTitle] = useState(editorProps?.title || '')
  const [shareOpen, setShareOpen] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const isEditorMode = !!editorProps
  const breadcrumbs = editorProps?.breadcrumbs || []
  const currentCrumbId = breadcrumbs[breadcrumbs.length - 1]?.id
  const showBreadcrumbs = breadcrumbs.length > 1
  const displayBreadcrumbs = breadcrumbs.length > 3
    ? [breadcrumbs[0], { id: 'ellipsis', title: '…' }, ...breadcrumbs.slice(-2)]
    : breadcrumbs
  const fullBreadcrumbLabel = breadcrumbs.map((crumb) => crumb.title || 'Untitled').join(' / ')

  // Focus input when editing
  useEffect(() => {
    if (isEditingTitle && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditingTitle])

  const handleTitleSubmit = () => {
    setIsEditingTitle(false)
    if (editTitle.trim() !== editorProps?.title) {
      editorProps?.onTitleChange?.(editTitle.trim() || 'Untitled')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTitleSubmit()
    } else if (e.key === 'Escape') {
      setEditTitle(editorProps?.title || '')
      setIsEditingTitle(false)
    }
  }

  const isLandingPage = pathname === '/'
  const isLoginPage = pathname === '/login'
  const isInApp = pathname.startsWith('/dashboard') || pathname.startsWith('/note/')

  // Logo always goes to home page (landing page)
  const logoHref = '/'

  // Get display name from profile or user metadata
  const displayName = profile?.display_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'User'

  // Get avatar from profile or user metadata
  const avatarUrl = profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture

  // Get email
  const email = profile?.email || user?.email || ''

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  // Mobile nav state for landing page
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  // Craft.do style header for landing page
  if (isLandingPage) {
    return (
      <header className="fixed top-0 left-0 right-0 z-50 bg-transparent">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          {/* Logo - Simple text */}
          <Link href="/" className="flex items-center">
            <span className="text-lg font-semibold text-foreground">AI Notes</span>
          </Link>

          {/* Center Navigation - Desktop */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm text-foreground/70 hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side - Auth buttons + Mobile menu toggle */}
          <div className="flex items-center gap-4">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-foreground/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
              aria-label={isMobileNavOpen ? 'Close menu' : 'Open menu'}
            >
              {isMobileNavOpen ? (
                <X className="h-5 w-5 text-foreground" />
              ) : (
                <Menu className="h-5 w-5 text-foreground" />
              )}
            </button>
            {isLoading ? (
              <div className="h-8 w-16 rounded bg-muted animate-pulse" />
            ) : isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-sm text-foreground/70 hover:text-foreground transition-colors"
                >
                  Dashboard
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="relative h-8 w-8 rounded-full"
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={avatarUrl || undefined} alt={displayName} referrerPolicy="no-referrer" />
                        <AvatarFallback className="bg-foreground/10 text-foreground text-xs">
                          {displayName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="flex items-center gap-2 p-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={avatarUrl || undefined} alt={displayName} referrerPolicy="no-referrer" />
                        <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{displayName}</span>
                        <span className="text-xs text-muted-foreground">{email}</span>
                      </div>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" className="cursor-pointer">
                        <User className="mr-2 h-4 w-4" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/settings" className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleSignOut}
                      className="text-destructive focus:text-destructive cursor-pointer"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm text-foreground/70 hover:text-foreground transition-colors"
                >
                  Log in
                </Link>
                <Button
                  asChild
                  size="sm"
                  className="h-9 px-5 rounded-full bg-foreground text-background hover:bg-foreground/90 text-sm font-medium"
                >
                  <Link href="/login">Try for free</Link>
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileNavOpen && (
          <div className="md:hidden bg-background/95 backdrop-blur-lg border-t border-border">
            <nav className="container mx-auto px-4 py-4 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setIsMobileNavOpen(false)}
                  className="text-sm text-foreground/70 hover:text-foreground transition-colors py-2"
                >
                  {link.label}
                </Link>
              ))}
              {!isAuthenticated && !isLoading && (
                <div className="pt-4 border-t border-border flex flex-col gap-3">
                  <Link
                    href="/login"
                    onClick={() => setIsMobileNavOpen(false)}
                    className="text-sm text-foreground/70 hover:text-foreground transition-colors py-2"
                  >
                    Log in
                  </Link>
                  <Button
                    asChild
                    size="sm"
                    className="w-full h-10 rounded-full bg-foreground text-background hover:bg-foreground/90 text-sm font-medium"
                  >
                    <Link href="/login" onClick={() => setIsMobileNavOpen(false)}>Try for free</Link>
                  </Button>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>
    )
  }

  // Standard header for app pages (Dashboard & Editor)
  // Craft-style: same background as sidebar and outer shell
  return (
    <header role="banner" className="fixed top-0 left-0 right-0 z-[var(--z-header)] w-full bg-[var(--craft-bg-secondary)]">
      <div className="flex h-14 items-center px-4">
        {/* Left side - Craft style: Sidebar toggle + Layout toggle */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* Sidebar Toggle */}
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-craft-secondary hover:text-craft-primary hover:bg-craft-hover transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
            title={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            aria-label={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
          >
            <PanelLeft className="h-4 w-4" />
          </button>

          {/* Layout Toggle (View options) */}
          <button
            className="p-2 rounded-lg text-craft-secondary hover:text-craft-primary hover:bg-craft-hover transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
            title="View options"
            aria-label="View options"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>

        {/* Center - Page title aligned with content area */}
        {/* On lg screens, offset by sidebar width (288px) when sidebar is open to center over content */}
        <div
          className="flex-1 min-w-0 flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
          style={{
            paddingLeft: isSidebarOpen ? 'calc((288px - 80px) / 2)' : '0px'
          }}
        >
          {isEditorMode ? (
            <div className="flex flex-col items-center min-w-0">
              {showBreadcrumbs && (
                <nav aria-label="Document path" className="mb-0.5 max-w-md">
                  <ol className="flex items-center gap-1 text-[11px] text-craft-muted">
                    {displayBreadcrumbs.map((crumb, index) => {
                      const isEllipsis = crumb.id === 'ellipsis'
                      const isCurrent = crumb.id === currentCrumbId
                      return (
                        <li key={`${crumb.id}-${index}`} className="flex items-center gap-1">
                          {isEllipsis ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span
                                  className="cursor-default text-craft-muted"
                                  aria-label="Collapsed path"
                                >
                                  …
                                </span>
                              </TooltipTrigger>
                              <TooltipContent side="bottom">{fullBreadcrumbLabel}</TooltipContent>
                            </Tooltip>
                          ) : isCurrent ? (
                            <span
                              aria-current="page"
                              title={crumb.title || 'Untitled'}
                              className="text-craft-secondary truncate max-w-[160px]"
                            >
                              {crumb.title || 'Untitled'}
                            </span>
                          ) : (
                            <Link
                              href={`/note/${crumb.id}`}
                              title={crumb.title || 'Untitled'}
                              className="truncate max-w-[160px] hover:text-craft-primary transition-colors"
                            >
                              {crumb.title || 'Untitled'}
                            </Link>
                          )}
                          {index < displayBreadcrumbs.length - 1 && (
                            <span className="text-craft-muted/60">/</span>
                          )}
                        </li>
                      )
                    })}
                  </ol>
                </nav>
              )}
              {isEditingTitle ? (
                <input
                  ref={inputRef}
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onBlur={handleTitleSubmit}
                  onKeyDown={handleKeyDown}
                  aria-label="Note title"
                  className="w-full max-w-md text-center text-sm font-medium bg-[color:var(--craft-bg-secondary)] border border-[var(--craft-border)] rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[color:var(--craft-accent)]/20 focus:border-[color:var(--craft-accent)] text-craft-primary"
                  placeholder="Untitled"
                />
              ) : (
                <button
                  onClick={() => {
                    setEditTitle(editorProps?.title || '')
                    setIsEditingTitle(true)
                  }}
                  className="group flex items-center gap-2 max-w-md px-3 py-1.5 rounded-lg hover:bg-craft-hover transition-colors"
                  aria-label="Rename document title"
                >
                  <span className="text-sm font-medium text-craft-primary truncate">
                    {editorProps?.title || 'Untitled'}
                  </span>
                </button>
              )}
            </div>
          ) : (
            <span className="text-sm font-medium text-craft-secondary">All Documents</span>
          )}
        </div>

        {/* Right side - Craft style: Star, AI, Share, Notifications, Help, More, Avatar */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {isEditorMode ? (
            <>
              {/* Save Status - subtle indicator */}
              <div className="mr-1">
                <SaveStatus editorProps={editorProps} />
              </div>

              {/* Star */}
              <button
                onClick={editorProps?.onStarToggle}
                className={cn(
                  'p-2 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1',
                  editorProps?.isStarred
                    ? 'text-[color:var(--craft-accent)] hover:bg-[var(--craft-accent-light)]'
                    : 'text-craft-muted hover:text-craft-secondary hover:bg-craft-hover'
                )}
                title={editorProps?.isStarred ? 'Remove from starred' : 'Add to starred'}
                aria-label={editorProps?.isStarred ? 'Remove from starred' : 'Add to starred'}
              >
                <Star className={cn('h-4 w-4', editorProps?.isStarred && 'fill-current')} />
              </button>

              {/* Help */}
              <button
                className="p-2 rounded-lg text-craft-muted hover:text-craft-secondary hover:bg-craft-hover transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
                title="Help"
                aria-label="Help"
              >
                <HelpCircle className="h-4 w-4" />
              </button>

              {/* Share Popover - Craft style */}
              <Popover open={shareOpen} onOpenChange={setShareOpen}>
                <PopoverTrigger asChild>
                  <button
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-full',
                      'bg-[color:var(--craft-bg-card)] text-craft-secondary',
                      'border border-[var(--craft-border)]',
                      'hover:bg-craft-hover hover:border-[var(--craft-border)]',
                      'transition-all duration-200',
                      'shadow-sm',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--craft-accent)]/40'
                    )}
                    aria-label="Share document"
                  >
                    <div className="relative">
                      <Share2 className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-xs font-medium">Share</span>
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-72 p-0">
                  <div className="p-3 border-b border-[var(--craft-border)]">
                    <h4 className="font-medium text-sm text-craft-primary">Share document</h4>
                    <p className="text-xs text-craft-secondary mt-0.5">Control who can access this note</p>
                  </div>

                  {/* Access Options */}
                  <div className="p-2 space-y-1" role="radiogroup" aria-label="Share access level">
                    <button
                      onClick={() => editorProps?.onShareAccessChange?.('private')}
                      role="radio"
                      aria-checked={editorProps?.shareAccess === 'private'}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors',
                        editorProps?.shareAccess === 'private'
                          ? 'bg-craft-hover text-craft-primary'
                          : 'hover:bg-craft-hover text-craft-secondary'
                      )}
                    >
                      <Lock className="h-4 w-4 text-craft-secondary" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Private</p>
                        <p className="text-xs text-craft-muted">Only you can access</p>
                      </div>
                      {editorProps?.shareAccess === 'private' && <Check className="h-4 w-4 text-[color:var(--craft-accent)]" />}
                    </button>

                    <button
                      onClick={() => editorProps?.onShareAccessChange?.('link')}
                      role="radio"
                      aria-checked={editorProps?.shareAccess === 'link'}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors',
                        editorProps?.shareAccess === 'link'
                          ? 'bg-craft-hover text-craft-primary'
                          : 'hover:bg-craft-hover text-craft-secondary'
                      )}
                    >
                      <Link2 className="h-4 w-4 text-craft-secondary" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Anyone with link</p>
                        <p className="text-xs text-craft-muted">Share via link</p>
                      </div>
                      {editorProps?.shareAccess === 'link' && <Check className="h-4 w-4 text-[color:var(--craft-accent)]" />}
                    </button>

                    <button
                      onClick={() => editorProps?.onShareAccessChange?.('public')}
                      role="radio"
                      aria-checked={editorProps?.shareAccess === 'public'}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors',
                        editorProps?.shareAccess === 'public'
                          ? 'bg-craft-hover text-craft-primary'
                          : 'hover:bg-craft-hover text-craft-secondary'
                      )}
                    >
                      <Globe className="h-4 w-4 text-craft-secondary" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Public</p>
                        <p className="text-xs text-craft-muted">Visible to everyone</p>
                      </div>
                      {editorProps?.shareAccess === 'public' && <Check className="h-4 w-4 text-[color:var(--craft-accent)]" />}
                    </button>
                  </div>

                  {/* Quick Actions */}
                  <div className="p-2 border-t border-[var(--craft-border)] space-y-1">
                    <button
                      onClick={() => {
                        editorProps?.onCopyLink?.()
                        setLinkCopied(true)
                        setTimeout(() => setLinkCopied(false), 2000)
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-craft-hover text-craft-secondary transition-colors"
                    >
                      {linkCopied ? (
                        <>
                          <Check className="h-4 w-4 text-[color:var(--craft-accent)]" />
                          <span className="text-sm text-[color:var(--craft-accent)]">Link copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span className="text-sm">Copy link</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        editorProps?.onEmailShare?.()
                        setShareOpen(false)
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-craft-hover text-craft-secondary transition-colors"
                    >
                      <Mail className="h-4 w-4" />
                      <span className="text-sm">Share via email</span>
                    </button>
                  </div>
                </PopoverContent>
              </Popover>

              {/* Notifications Toggle */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={editorProps?.onToggleNotifications}
                      aria-label={editorProps?.notificationsEnabled ? 'Disable notifications' : 'Enable notifications'}
                      className={cn(
                        'p-2 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1',
                        editorProps?.notificationsEnabled
                          ? 'text-craft-secondary hover:text-craft-primary hover:bg-craft-hover'
                          : 'text-craft-muted hover:text-craft-secondary hover:bg-craft-hover'
                      )}
                    >
                      {editorProps?.notificationsEnabled ? (
                        <Bell className="h-4 w-4" />
                      ) : (
                        <BellOff className="h-4 w-4" />
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">
                      {editorProps?.notificationsEnabled ? 'Notifications on' : 'Notifications off'}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* More Actions */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="p-2 rounded-lg text-craft-muted hover:text-craft-secondary hover:bg-craft-hover transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
                    title="More actions"
                    aria-label="More actions"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={editorProps?.onExport} className="gap-2">
                    <Download className="h-4 w-4" />
                    Export
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={editorProps?.onDuplicate} className="gap-2">
                    <Copy className="h-4 w-4" />
                    Duplicate
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={editorProps?.onVersionHistory} className="gap-2">
                    <Clock className="h-4 w-4" />
                    Version History
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={editorProps?.onDelete}
                    className="gap-2 text-red-600 focus:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Separator before avatar */}
              <div className="w-px h-6 bg-[var(--craft-border)] mx-2" />
            </>
          ) : null}

          {/* Avatar dropdown - always shown */}
          {isLoading ? (
            <div className="h-9 w-9 rounded-full bg-muted animate-pulse" />
          ) : isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-9 w-9 rounded-full"
                >
                  <Avatar className="h-9 w-9 border-2 border-primary/20 hover:border-primary/50 transition-colors">
                    <AvatarImage src={avatarUrl || undefined} alt={displayName} referrerPolicy="no-referrer" />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {displayName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex items-center gap-2 p-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={avatarUrl || undefined} alt={displayName} referrerPolicy="no-referrer" />
                    <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{displayName}</span>
                    <span className="text-xs text-muted-foreground">{email}</span>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="text-destructive focus:text-destructive cursor-pointer"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            !isLoginPage && (
              <Button asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            )
          )}
        </div>
      </div>
    </header>
  )
}

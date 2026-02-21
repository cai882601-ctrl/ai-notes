'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Brain, Send, Loader2, AlertCircle, RefreshCw, MessageSquare, BookOpen, Zap, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { SourceNotesList, type SourceNote } from './SourceNoteCard'
import { AIQuickActions } from './AIQuickActions'
import { type QuickAction, getPromptWithContent } from '@/lib/ai/quick-actions'

type ChatMode = 'chat' | 'notes' | 'quick'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: SourceNote[]
}

interface AIChatPanelProps {
  noteTitle?: string
  noteContent?: string
}

export function AIChatPanel({ noteTitle, noteContent }: AIChatPanelProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<ChatMode>('chat')
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isIndexing, setIsIndexing] = useState(false)
  const [activeActionId, setActiveActionId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const hasIndexedRef = useRef(false)

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  // Auto-index notes when switching to notes mode (only once per session)
  useEffect(() => {
    if (mode === 'notes' && !hasIndexedRef.current) {
      hasIndexedRef.current = true
      setIsIndexing(true)
      fetch('/api/ai/reindex', { method: 'POST' })
        .then(res => res.json())
        .then(data => {
          if (data.indexed > 0) {
            console.log(`[AI Notes] Indexed ${data.indexed} notes`)
          }
        })
        .catch(err => {
          console.error('[AI Notes] Index error:', err)
        })
        .finally(() => {
          setIsIndexing(false)
        })
    }
  }, [mode])

  // Clear messages when switching modes
  const handleModeChange = (newMode: ChatMode) => {
    if (newMode !== mode) {
      setMode(newMode)
      setMessages([])
      setError(null)
      setActiveActionId(null)
    }
  }

  // Handle quick action click
  const handleQuickAction = async (action: QuickAction) => {
    if (!noteContent || isLoading) return

    setActiveActionId(action.id)
    setError(null)

    const prompt = getPromptWithContent(action, noteContent)

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: `[${action.label}]`,
    }

    setMessages((prev) => [...prev, userMessage])

    const assistantMessageId = `assistant-${Date.now()}`
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
    }
    setMessages((prev) => [...prev, assistantMessage])
    setIsLoading(true)

    try {
      abortControllerRef.current = new AbortController()

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: prompt }],
          noteContext: '',
        }),
        signal: abortControllerRef.current?.signal,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Error: ${response.status}`)
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No response body')

      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed || !trimmed.startsWith('data: ')) continue

          const data = trimmed.slice(6)
          if (data === '[DONE]') continue

          try {
            const parsed = JSON.parse(data)
            if (parsed.content) {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessageId
                    ? { ...msg, content: msg.content + parsed.content }
                    : msg
                )
              )
            }
          } catch {
            // Skip malformed JSON
          }
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return
      }

      const errorMessage =
        err instanceof Error ? err.message : 'Failed to get AI response'
      setError(errorMessage)

      setMessages((prev) =>
        prev.filter((msg) => msg.id !== assistantMessageId)
      )
    } finally {
      setIsLoading(false)
      setActiveActionId(null)
      abortControllerRef.current = null
    }
  }

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    setError(null)

    const assistantMessageId = `assistant-${Date.now()}`
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      sources: [],
    }
    setMessages((prev) => [...prev, assistantMessage])

    try {
      abortControllerRef.current = new AbortController()

      if (mode === 'notes') {
        // Ask Your Notes mode
        await handleAskNotes(userMessage, assistantMessageId)
      } else {
        // Regular chat mode
        await handleRegularChat(userMessage, assistantMessageId)
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return
      }

      const errorMessage =
        err instanceof Error ? err.message : 'Failed to get AI response'
      setError(errorMessage)

      setMessages((prev) =>
        prev.filter((msg) => msg.id !== assistantMessageId)
      )
    } finally {
      setIsLoading(false)
      abortControllerRef.current = null
    }
  }

  const handleAskNotes = async (userMessage: Message, assistantMessageId: string) => {
    const response = await fetch('/api/ai/ask-notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: userMessage.content }),
      signal: abortControllerRef.current?.signal,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Error: ${response.status}`)
    }

    const reader = response.body?.getReader()
    if (!reader) throw new Error('No response body')

    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data: ')) continue

        const data = trimmed.slice(6)
        if (data === '[DONE]') continue

        try {
          const parsed = JSON.parse(data)

          if (parsed.type === 'sources') {
            // Update sources
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessageId
                  ? { ...msg, sources: parsed.sources }
                  : msg
              )
            )
          } else if (parsed.type === 'content' && parsed.content) {
            // Update content
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessageId
                  ? { ...msg, content: msg.content + parsed.content }
                  : msg
              )
            )
          }
        } catch {
          // Skip malformed JSON
        }
      }
    }
  }

  const handleRegularChat = async (userMessage: Message, assistantMessageId: string) => {
    const apiMessages = [...messages, userMessage]
      .filter((m) => m.id !== assistantMessageId)
      .map((m) => ({ role: m.role, content: m.content }))

    const noteContext = noteContent
      ? `Title: ${noteTitle || 'Untitled'}\n\nContent:\n${noteContent}`
      : ''

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: apiMessages, noteContext }),
      signal: abortControllerRef.current?.signal,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Error: ${response.status}`)
    }

    const reader = response.body?.getReader()
    if (!reader) throw new Error('No response body')

    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data: ')) continue

        const data = trimmed.slice(6)
        if (data === '[DONE]') continue

        try {
          const parsed = JSON.parse(data)
          if (parsed.content) {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessageId
                  ? { ...msg, content: msg.content + parsed.content }
                  : msg
              )
            )
          }
        } catch {
          // Skip malformed JSON
        }
      }
    }
  }

  const handleRetry = () => {
    setError(null)
    const lastUserMessage = [...messages]
      .reverse()
      .find((m) => m.role === 'user')
    if (lastUserMessage) {
      setInput(lastUserMessage.content)
      setMessages((prev) =>
        prev.filter((m) => m.id !== lastUserMessage.id)
      )
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const clearChat = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    setMessages([])
    setIsLoading(false)
    setError(null)
  }

  const handleNoteClick = (noteId: string) => {
    setIsOpen(false)
    router.push(`/note/${noteId}`)
  }

  const suggestions = mode === 'notes'
    ? ['What did I write about React?', 'Summarize my recent notes', 'Find notes about TypeScript']
    : ['Summarize this note', 'What are the key points?', 'Explain the main concepts']

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <button
          className={cn(
            'fixed bottom-6 right-6 z-50',
            'flex items-center gap-2 px-4 py-3 rounded-2xl',
            'bg-[color:var(--craft-bg-card)] text-craft-primary font-medium text-sm',
            'border border-[var(--craft-border)]',
            'shadow-[0_8px_24px_rgba(0,0,0,0.08)]',
            'hover:bg-craft-hover hover:shadow-[0_12px_32px_rgba(0,0,0,0.12)]',
            'hover:scale-[1.01] active:scale-[0.99]',
            'transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
            // Pulse animation when loading
            isLoading && 'animate-pulse'
          )}
        >
          <Sparkles className="h-4 w-4 text-[color:var(--craft-accent)]" />
          <span>Assistant</span>
        </button>
      </SheetTrigger>

      <SheetContent className="w-[90vw] max-w-md flex flex-col p-0 border-l border-[var(--craft-border)] bg-[color:var(--craft-bg-card)]">
        <SheetHeader className="px-4 py-3 bg-[color:var(--craft-bg-secondary)] border-b border-[var(--craft-border)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative p-1.5 rounded-lg bg-[color:var(--craft-accent-light)] text-[color:var(--craft-accent)] shadow-sm">
                <Sparkles className="h-4 w-4" />
                {isLoading && (
                  <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[color:var(--craft-accent)]/70 animate-ping" />
                )}
              </div>
              <div>
                <SheetTitle className="text-base font-semibold text-craft-primary">AI Assistant</SheetTitle>
                <p className="text-[10px] text-craft-secondary -mt-0.5">Powered by AI</p>
              </div>
            </div>
            {messages.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearChat}
                className="text-craft-secondary hover:text-craft-primary hover:bg-craft-hover text-xs h-7 px-2"
              >
                Clear chat
              </Button>
            )}
          </div>

          {/* Mode Toggle */}
          <div className="flex gap-1 mt-3 p-1 bg-[color:var(--craft-bg-secondary)] rounded-xl" role="tablist" aria-label="AI assistant mode">
            <button
              role="tab"
              aria-selected={mode === 'chat'}
              onClick={() => handleModeChange('chat')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
                mode === 'chat'
                  ? 'bg-[color:var(--craft-bg-card)] text-craft-primary shadow-sm ring-1 ring-[var(--craft-border)]'
                  : 'text-craft-secondary hover:text-craft-primary'
              )}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Chat</span>
            </button>
            <button
              role="tab"
              aria-selected={mode === 'notes'}
              onClick={() => handleModeChange('notes')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
                mode === 'notes'
                  ? 'bg-[color:var(--craft-bg-card)] text-craft-primary shadow-sm ring-1 ring-[var(--craft-border)]'
                  : 'text-craft-secondary hover:text-craft-primary'
              )}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Notes</span>
            </button>
            <button
              role="tab"
              aria-selected={mode === 'quick'}
              onClick={() => handleModeChange('quick')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
                mode === 'quick'
                  ? 'bg-[color:var(--craft-bg-card)] text-craft-primary shadow-sm ring-1 ring-[var(--craft-border)]'
                  : 'text-craft-secondary hover:text-craft-primary'
              )}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Quick</span>
            </button>
          </div>
        </SheetHeader>

        {/* Messages area */}
        {mode === 'quick' && messages.length === 0 ? (
          <AIQuickActions
            onActionClick={handleQuickAction}
            isLoading={isLoading}
            activeActionId={activeActionId}
            disabled={!noteContent}
          />
        ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ overscrollBehavior: 'contain' }}>
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
              {mode === 'notes' ? (
                <BookOpen className="h-12 w-12 mb-4 opacity-50" />
              ) : mode === 'quick' ? (
                <Zap className="h-12 w-12 mb-4 opacity-50" />
              ) : (
                <Brain className="h-12 w-12 mb-4 opacity-50" />
              )}
              <p className="font-medium">
                {mode === 'notes'
                  ? 'Ask about your notes'
                  : mode === 'quick'
                    ? 'Quick AI Actions'
                    : 'Ask me about your note'}
              </p>
              <p className="text-sm mt-1">
                {mode === 'notes'
                  ? 'Search and chat with your entire knowledge base'
                  : mode === 'quick'
                    ? 'One-click AI operations for your note'
                    : `I can help with "${noteTitle || 'your note'}"`}
              </p>
              {isIndexing && mode === 'notes' && (
                <p className="text-xs mt-2 text-primary flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Indexing your notes...
                </p>
              )}
              {mode !== 'quick' && (
              <div className="mt-6 space-y-2">
                <p className="text-xs text-muted-foreground/70">Try asking:</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setInput(suggestion)}
                      className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-primary/50 hover:bg-primary/5 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
              )}
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div key={message.id}>
                  <div
                    className={cn(
                      'flex',
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={cn(
                        'max-w-[85%] rounded-2xl px-4 py-2',
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      )}
                    >
                      <p className="text-sm whitespace-pre-wrap">
                        {message.content}
                        {message.role === 'assistant' &&
                          isLoading &&
                          message.id === messages[messages.length - 1]?.id && (
                            <span className="typing-cursor" />
                          )}
                      </p>
                    </div>
                  </div>

                  {/* Show sources for assistant messages in notes mode */}
                  {message.role === 'assistant' &&
                    message.sources &&
                    message.sources.length > 0 && (
                      <div className="mt-3 ml-0">
                        <SourceNotesList
                          sources={message.sources}
                          onNoteClick={handleNoteClick}
                        />
                      </div>
                    )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mx-4 mb-2 flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRetry}
              className="h-7 px-2 text-destructive hover:text-destructive"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Retry
            </Button>
          </div>
        )}

        {/* Input area */}
        <div className="border-t border-[var(--craft-border)] p-4 bg-[color:var(--craft-bg-secondary)]">
          <div className="flex gap-2 items-end">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Message"
              name="message"
              placeholder={
                mode === 'notes'
                  ? 'Ask about your notes...'
                  : mode === 'quick'
                    ? 'Or type a custom prompt...'
                    : 'Ask about this note...'
              }
              className="min-h-[44px] max-h-32 resize-none rounded-xl border-[var(--craft-border)] bg-[color:var(--craft-bg-card)] focus:border-[color:var(--craft-accent)] focus:ring-[color:var(--craft-accent)]/20 text-sm"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className={cn(
                'h-[44px] w-[44px] shrink-0 rounded-xl flex items-center justify-center transition-all duration-200',
                input.trim() && !isLoading
                  ? 'bg-[color:var(--craft-accent)] text-white shadow-md hover:shadow-lg hover:opacity-90 hover:scale-105'
                  : 'bg-[color:var(--craft-bg-hover)] text-craft-muted cursor-not-allowed'
              )}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </div>
          <p className="mt-2.5 text-[11px] text-craft-muted text-center">
            {mode === 'notes'
              ? 'Searches across all your notes'
              : mode === 'quick'
                ? 'Applies actions to your current note'
                : 'Uses current note as context'}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}

import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { searchNotesBySimilarity, buildRAGPrompt, generateExcerpt } from '@/lib/ai/rag'

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
const MODEL = process.env.OPENROUTER_MODEL || 'anthropic/claude-3-haiku'

// Rate limiter
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT = 10
const RATE_LIMIT_WINDOW = 60 * 1000

function checkRateLimit(userId: string): boolean {
  const now = Date.now()

  // Cleanup expired entries to prevent memory leak
  for (const [key, value] of rateLimitMap) {
    if (now > value.resetAt + 5 * 60 * 1000) {
      rateLimitMap.delete(key)
    }
  }

  // Size cap to prevent unbounded growth
  if (rateLimitMap.size > 1000) {
    rateLimitMap.clear()
  }

  const userLimit = rateLimitMap.get(userId)

  if (!userLimit || now > userLimit.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW })
    return true
  }

  if (userLimit.count >= RATE_LIMIT) {
    return false
  }

  userLimit.count++
  return true
}

interface AskNotesRequest {
  query: string
  options?: {
    topK?: number
    threshold?: number
  }
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()

  try {
    // Authentication
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized. Please log in.' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Rate limiting
    if (!checkRateLimit(user.id)) {
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded. Please wait.' }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Parse request
    let body: AskNotesRequest
    try {
      body = await request.json()
    } catch {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const { query, options } = body

    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Query is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Check API key (OpenRouter is used for both embeddings and chat)
    if (!process.env.OPENROUTER_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'OpenRouter API key not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Get total notes count for metadata
    const { count: totalNotes } = await supabase
      .from('notes')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .not('embedding', 'is', null)

    // Search for relevant notes (threshold 0.3 = 30% similarity minimum)
    const matchedNotes = await searchNotesBySimilarity(query, user.id, {
      topK: options?.topK || 5,
      threshold: options?.threshold || 0.3,
    })

    // Build RAG prompt
    const ragPrompt = buildRAGPrompt({
      query,
      matchedNotes,
      totalNotesSearched: totalNotes || 0,
    })

    // Call LLM via OpenRouter with streaming
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || '',
        'X-Title': 'AI Notes - Ask Your Notes',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: ragPrompt }],
        stream: true,
        max_tokens: 1024,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Ask Notes] OpenRouter error:', response.status, errorText)
      return new Response(
        JSON.stringify({ error: `AI service error: ${response.status}` }),
        { status: response.status, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Prepare sources metadata
    const sources = matchedNotes.map((note) => ({
      noteId: note.id,
      title: note.title,
      excerpt: generateExcerpt(note.content),
      similarity: note.similarity,
      updatedAt: note.updated_at,
    }))

    // Stream the response with sources in the first chunk
    const encoder = new TextEncoder()
    const decoder = new TextDecoder()

    const stream = new ReadableStream({
      async start(controller) {
        // Send sources metadata first
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              type: 'sources',
              sources,
              metadata: {
                totalNotesSearched: totalNotes || 0,
                matchedCount: matchedNotes.length,
                processingTime: Date.now() - startTime,
              },
            })}\n\n`
          )
        )

        // Stream LLM response
        const reader = response.body?.getReader()
        if (!reader) {
          controller.close()
          return
        }

        let buffer = ''

        try {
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
              if (data === '[DONE]') {
                controller.enqueue(encoder.encode('data: [DONE]\n\n'))
                continue
              }

              try {
                const parsed = JSON.parse(data)
                const content = parsed.choices?.[0]?.delta?.content
                if (content) {
                  controller.enqueue(
                    encoder.encode(
                      `data: ${JSON.stringify({ type: 'content', content })}\n\n`
                    )
                  )
                }
              } catch {
                // Skip malformed JSON
              }
            }
          }
        } catch (error) {
          console.error('[Ask Notes] Stream error:', error)
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    console.error('[Ask Notes] Error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

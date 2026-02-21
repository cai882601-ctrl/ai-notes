import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateNoteEmbedding, formatEmbeddingForPgVector } from '@/lib/ai/embedding'

interface EmbeddingRequest {
  noteId: string
}

/**
 * POST /api/ai/embedding
 * Generate and store embedding for a note
 */
export async function POST(request: NextRequest) {
  try {
    // Authentication
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Parse request
    let body: EmbeddingRequest
    try {
      body = await request.json()
    } catch {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const { noteId } = body

    if (!noteId) {
      return new Response(
        JSON.stringify({ error: 'noteId is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Check API key
    if (!process.env.OPENROUTER_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'OpenRouter API key not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Get the note
    const { data: note, error: noteError } = await supabase
      .from('notes')
      .select('id, title, content, user_id')
      .eq('id', noteId)
      .eq('user_id', user.id)
      .single()

    if (noteError || !note) {
      return new Response(
        JSON.stringify({ error: 'Note not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Skip if content is empty
    if (!note.content || note.content.trim().length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: 'Skipped - empty content',
          noteId
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Generate embedding
    const { embedding, usage } = await generateNoteEmbedding(
      note.title || '',
      note.content || ''
    )

    // Store embedding in database
    const { error: updateError } = await supabase
      .from('notes')
      .update({
        embedding: formatEmbeddingForPgVector(embedding),
        embedding_updated_at: new Date().toISOString(),
      })
      .eq('id', noteId)
      .eq('user_id', user.id)

    if (updateError) {
      console.error('[Embedding] Update error:', updateError)
      return new Response(
        JSON.stringify({ error: 'Failed to store embedding' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({
        success: true,
        noteId,
        usage,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('[Embedding] Error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

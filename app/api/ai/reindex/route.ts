import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateNoteEmbedding, formatEmbeddingForPgVector } from '@/lib/ai/embedding'

/**
 * POST /api/ai/reindex
 * Batch generate embeddings for all notes without embeddings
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

    // Check API key
    if (!process.env.OPENROUTER_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'OpenRouter API key not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Get notes without embeddings
    const { data: notes, error: notesError } = await supabase
      .from('notes')
      .select('id, title, content')
      .eq('user_id', user.id)
      .is('embedding', null)

    if (notesError) {
      return new Response(
        JSON.stringify({ error: notesError.message }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!notes || notes.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: 'No notes need indexing', indexed: 0 }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Generate embeddings for each note
    const results = []
    for (const note of notes) {
      try {
        // Skip empty content
        if (!note.content || note.content.trim().length === 0) {
          results.push({ id: note.id, status: 'skipped', reason: 'empty content' })
          continue
        }

        // Generate embedding
        const { embedding } = await generateNoteEmbedding(
          note.title || '',
          note.content || ''
        )

        // Store embedding
        const { error: updateError } = await supabase
          .from('notes')
          .update({
            embedding: formatEmbeddingForPgVector(embedding),
            embedding_updated_at: new Date().toISOString(),
          })
          .eq('id', note.id)
          .eq('user_id', user.id)

        if (updateError) {
          results.push({ id: note.id, status: 'error', reason: updateError.message })
        } else {
          results.push({ id: note.id, status: 'success' })
        }
      } catch (err) {
        results.push({
          id: note.id,
          status: 'error',
          reason: err instanceof Error ? err.message : 'Unknown error'
        })
      }
    }

    const successCount = results.filter(r => r.status === 'success').length

    return new Response(
      JSON.stringify({
        success: true,
        message: `Indexed ${successCount} of ${notes.length} notes`,
        indexed: successCount,
        total: notes.length,
        results
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('[Reindex] Error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

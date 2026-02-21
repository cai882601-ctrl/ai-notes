import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface MarkRecallRequest {
  noteId: string
}

/**
 * POST /api/recall/mark
 * Mark a note as reviewed (updates last_viewed_at and increments view_count)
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
    let body: MarkRecallRequest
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

    // Get current note to increment view_count
    const { data: note, error: fetchError } = await supabase
      .from('notes')
      .select('view_count')
      .eq('id', noteId)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !note) {
      return new Response(
        JSON.stringify({ error: 'Note not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Update note
    const { error: updateError } = await supabase
      .from('notes')
      .update({
        last_viewed_at: new Date().toISOString(),
        view_count: (note.view_count || 0) + 1,
      })
      .eq('id', noteId)
      .eq('user_id', user.id)

    if (updateError) {
      console.error('[Recall Mark] Update error:', updateError)
      return new Response(
        JSON.stringify({ error: 'Failed to mark as reviewed' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ success: true, noteId }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('[Recall Mark] Error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

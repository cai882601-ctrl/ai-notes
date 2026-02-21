import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getTopRecallNotes, formatDaysSince } from '@/lib/recall/algorithm'

/**
 * GET /api/recall
 * Get notes recommended for recall/review
 */
export async function GET(request: NextRequest) {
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

    // Get limit from query params
    const { searchParams } = new URL(request.url)
    const limit = Math.min(parseInt(searchParams.get('limit') || '3'), 10)

    // Fetch user's notes
    const { data: notes, error: notesError } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (notesError) {
      console.error('[Recall] Notes fetch error:', notesError)
      return new Response(
        JSON.stringify({ error: notesError.message }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!notes || notes.length === 0) {
      return new Response(
        JSON.stringify({ notes: [], message: 'No notes to recall' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Get top recall notes using algorithm
    const recallNotes = getTopRecallNotes(notes, limit)

    // Format response
    const formattedNotes = recallNotes.map(note => ({
      id: note.id,
      title: note.title || 'Untitled',
      excerpt: note.content?.slice(0, 150) || '',
      recallScore: note.recall_score,
      daysSinceViewed: note.days_since_viewed,
      daysSinceCreated: note.days_since_created,
      formattedTime: formatDaysSince(note.days_since_viewed),
      viewCount: note.view_count || 0,
      createdAt: note.created_at,
      lastViewedAt: note.last_viewed_at,
    }))

    return new Response(
      JSON.stringify({
        notes: formattedNotes,
        totalNotes: notes.length,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('[Recall] Error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

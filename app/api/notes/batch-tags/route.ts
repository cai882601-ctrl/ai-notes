import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { Tag } from '@/lib/database.types'

/**
 * POST /api/notes/batch-tags
 * Get tags for multiple notes in a single request
 * Fixes N+1 query problem where each note fetches tags separately
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { noteIds } = body as { noteIds?: string[] }

    if (!noteIds || !Array.isArray(noteIds) || noteIds.length === 0) {
      return NextResponse.json({ error: 'noteIds array is required' }, { status: 400 })
    }

    // Limit to prevent abuse
    if (noteIds.length > 100) {
      return NextResponse.json({ error: 'Maximum 100 notes per request' }, { status: 400 })
    }

    // Get all note_tags relationships for the given notes in one query
    const { data: noteTags, error } = await supabase
      .from('note_tags')
      .select(`
        note_id,
        tags (
          id,
          name,
          color,
          created_at
        )
      `)
      .in('note_id', noteIds)

    if (error) {
      console.error('[Batch Tags API] Error:', error)
      return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 })
    }

    // Transform into a map: { noteId: Tag[] }
    const tagsMap: Record<string, Tag[]> = {}

    // Initialize all noteIds with empty arrays
    for (const noteId of noteIds) {
      tagsMap[noteId] = []
    }

    // Populate with actual tags
    if (noteTags) {
      for (const nt of noteTags) {
        if (nt.tags && nt.note_id) {
          tagsMap[nt.note_id].push(nt.tags as Tag)
        }
      }
    }

    return NextResponse.json({ tagsMap })
  } catch (error) {
    console.error('[Batch Tags API] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

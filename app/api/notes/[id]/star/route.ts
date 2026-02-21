import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * POST /api/notes/[id]/star
 * Toggle star status for a note
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get current star status - use * to avoid column not found error
    const { data: note, error: fetchError } = await supabase
      .from('notes')
      .select('id, is_starred')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (fetchError) {
      // Note not found
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json({ error: 'Note not found' }, { status: 404 })
      }
      // Column might not exist - try to handle gracefully
      if (fetchError.message?.includes('is_starred') || fetchError.code === '42703') {
        console.error('[Star API] is_starred column does not exist. Please run: ALTER TABLE notes ADD COLUMN IF NOT EXISTS is_starred BOOLEAN DEFAULT false;')
        return NextResponse.json({
          error: 'Star feature needs database setup. Run migration to add is_starred column.',
          code: 'COLUMN_NOT_FOUND'
        }, { status: 503 })
      }
      console.error('[Star API] Error fetching note:', fetchError)
      return NextResponse.json({ error: 'Failed to fetch note' }, { status: 500 })
    }

    // Toggle star status
    const newStarStatus = !note?.is_starred
    const { error: updateError } = await supabase
      .from('notes')
      .update({ is_starred: newStarStatus })
      .eq('id', id)
      .eq('user_id', user.id)

    if (updateError) {
      // Column might not exist
      if (updateError.code === '42703') {
        return NextResponse.json({
          error: 'Star feature is being set up. Please try again later.',
          code: 'COLUMN_NOT_FOUND'
        }, { status: 503 })
      }
      console.error('[Star API] Error updating star status:', updateError)
      return NextResponse.json({ error: 'Failed to update star status' }, { status: 500 })
    }

    return NextResponse.json({ is_starred: newStarStatus })
  } catch (error) {
    console.error('[Star API] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * GET /api/notes/[id]/star
 * Get star status for a note
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: note, error } = await supabase
      .from('notes')
      .select('is_starred')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Note not found' }, { status: 404 })
      }
      console.error('[Star API] Error fetching star status:', error)
      return NextResponse.json({ error: 'Failed to fetch star status' }, { status: 500 })
    }

    return NextResponse.json({ is_starred: note?.is_starred || false })
  } catch (error) {
    console.error('[Star API] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

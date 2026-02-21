import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { NoteInsert } from '@/lib/database.types'
import { rateLimit } from '@/lib/rate-limit'

const limiter = rateLimit({ interval: 60_000, uniqueTokenPerInterval: 500 })

// POST /api/notes - Create a new note
export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'anonymous'
    const { success } = limiter.check(30, ip)
    if (!success) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const body = await request.json()
    const { title, content, folder_id, parent_note_id } = body

    const noteData: NoteInsert = {
      title: title || 'Untitled',
      content: content || '',
      user_id: user.id,
      // Only set folder_id if it's a valid string
      ...(folder_id ? { folder_id } : {}),
      // Only set parent_note_id if it's a valid string
      ...(parent_note_id ? { parent_note_id } : {}),
    }

    const { data: note, error } = await supabase
      .from('notes')
      .insert(noteData)
      .select()
      .single()

    if (error) {
      console.error('[POST /api/notes] Error:', error.message)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(note)
  } catch (err) {
    console.error('[POST /api/notes] Exception:', err)
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 })
  }
}

// GET /api/notes - Get all notes for the current user
export async function GET() {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { data: notes, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (error) {
      console.error('[GET /api/notes] Error:', error.message)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ notes: notes || [] })
  } catch (err) {
    console.error('[GET /api/notes] Exception:', err)
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 })
  }
}

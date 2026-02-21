import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const MAX_DEPTH = 20

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: noteId } = await params
    if (!noteId) {
      return NextResponse.json({ error: 'Note ID is required' }, { status: 400 })
    }

    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const path: Array<{ id: string; title: string }> = []
    const visited = new Set<string>()
    let currentId: string | null = noteId
    let depth = 0

    while (currentId && depth < MAX_DEPTH) {
      if (visited.has(currentId)) break
      visited.add(currentId)

      const { data, error }: { data: { id: string; title: string | null; parent_note_id: string | null } | null; error: unknown } = await supabase
        .from('notes')
        .select('id, title, parent_note_id')
        .eq('id', currentId)
        .eq('user_id', user.id)
        .maybeSingle()

      if (error || !data) break

      path.push({ id: data.id, title: data.title || 'Untitled' })
      currentId = data.parent_note_id
      depth += 1
    }

    return NextResponse.json({ path: path.reverse() })
  } catch (error) {
    console.error('[GET /api/notes/[id]/path] Error:', error)
    return NextResponse.json({ error: 'Failed to build note path' }, { status: 500 })
  }
}

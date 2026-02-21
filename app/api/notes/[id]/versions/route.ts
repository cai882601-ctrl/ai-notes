import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('note_versions')
    .select('id, title, version_number, created_at')
    .eq('note_id', id)
    .eq('user_id', user.id)
    .order('version_number', { ascending: false })
    .limit(50)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ versions: data })
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Get current note content
  const { data: note, error: noteError } = await supabase
    .from('notes')
    .select('title, content')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (noteError || !note) return NextResponse.json({ error: 'Note not found' }, { status: 404 })

  // Get next version number
  const { data: lastVersion } = await supabase
    .from('note_versions')
    .select('version_number')
    .eq('note_id', id)
    .order('version_number', { ascending: false })
    .limit(1)
    .single()

  const nextVersion = (lastVersion?.version_number || 0) + 1

  const { data, error } = await supabase
    .from('note_versions')
    .insert({
      note_id: id,
      user_id: user.id,
      title: note.title,
      content: note.content,
      version_number: nextVersion,
    })
    .select('id, version_number, created_at')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ version: data }, { status: 201 })
}

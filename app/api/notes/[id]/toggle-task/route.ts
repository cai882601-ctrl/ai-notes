import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { taskIndex, checked } = await request.json()
  if (typeof taskIndex !== 'number' || typeof checked !== 'boolean') {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  }

  // Fetch note
  const { data: note, error: fetchError } = await supabase
    .from('notes')
    .select('content')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (fetchError || !note) {
    return NextResponse.json({ error: 'Note not found' }, { status: 404 })
  }

  // Toggle the task item in HTML content
  let content = note.content || ''
  let currentIndex = 0
  content = content.replace(
    /<li[^>]*data-type="taskItem"[^>]*data-checked="(true|false)"[^>]*>/g,
    (match, currentChecked) => {
      if (currentIndex === taskIndex) {
        currentIndex++
        return match.replace(
          `data-checked="${currentChecked}"`,
          `data-checked="${checked}"`
        )
      }
      currentIndex++
      return match
    }
  )

  const { error: updateError } = await supabase
    .from('notes')
    .update({ content, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user.id)

  if (updateError) {
    return NextResponse.json({ error: 'Update failed' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

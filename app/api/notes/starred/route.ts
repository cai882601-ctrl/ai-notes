import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * GET /api/notes/starred
 * Get all starred notes for the current user
 */
export async function GET() {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: notes, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_starred', true)
      .order('updated_at', { ascending: false })

    if (error) {
      // Column might not exist yet
      if (error.code === '42703') {
        return NextResponse.json({ notes: [] })
      }
      console.error('[Starred Notes API] Error fetching starred notes:', error)
      return NextResponse.json({ notes: [] }) // Graceful fallback
    }

    return NextResponse.json({ notes: notes || [] })
  } catch (error) {
    console.error('[Starred Notes API] Error:', error)
    return NextResponse.json({ notes: [] }) // Graceful fallback
  }
}

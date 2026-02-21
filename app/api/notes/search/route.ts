import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const query = request.nextUrl.searchParams.get('q')
  const limit = parseInt(request.nextUrl.searchParams.get('limit') || '20')

  if (!query || query.trim().length === 0) {
    return NextResponse.json({ results: [] })
  }

  const { data, error } = await supabase.rpc('search_notes_fulltext', {
    query: query.trim(),
    p_user_id: user.id,
    p_limit: Math.min(limit, 50),
  })

  if (error) {
    // Fallback to ILIKE search if fulltext search fails (e.g., migration not applied)
    const { data: fallback, error: fallbackError } = await supabase
      .from('notes')
      .select('id, title, content, updated_at')
      .eq('user_id', user.id)
      .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
      .order('updated_at', { ascending: false })
      .limit(limit)

    if (fallbackError) {
      return NextResponse.json({ error: fallbackError.message }, { status: 500 })
    }
    return NextResponse.json({ results: fallback || [] })
  }

  return NextResponse.json({ results: data || [] })
}

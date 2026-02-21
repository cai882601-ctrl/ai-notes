import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET /api/monitor/items - Get paginated items for a monitor task
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const taskId = searchParams.get('task_id')
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 100)
    const showDuplicates = searchParams.get('show_duplicates') === 'true'

    if (!taskId) {
      return NextResponse.json({ error: 'task_id is required' }, { status: 400 })
    }

    const offset = (page - 1) * limit

    let query = supabase
      .from('monitor_items')
      .select('*', { count: 'exact' })
      .eq('task_id', taskId)
      .eq('user_id', user.id)
      .order('collected_at', { ascending: false })

    if (!showDuplicates) {
      query = query.eq('is_duplicate', false)
    }

    const { data: items, error, count } = await query
      .range(offset, offset + limit - 1)

    if (error) {
      console.error('[GET /api/monitor/items] Error:', error.message)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      items: items || [],
      total: count || 0,
      page,
      limit,
    })
  } catch (err) {
    console.error('[GET /api/monitor/items] Exception:', err)
    return NextResponse.json({ error: 'Failed to fetch items' }, { status: 500 })
  }
}

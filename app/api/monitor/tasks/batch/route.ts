import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// POST /api/monitor/tasks/batch - Batch operations on monitor tasks
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const body = await request.json()
    const { action, task_ids } = body as { action: string; task_ids: string[] }

    if (!action || !task_ids || !Array.isArray(task_ids) || task_ids.length === 0) {
      return NextResponse.json({ error: 'action and task_ids[] are required' }, { status: 400 })
    }

    if (task_ids.length > 50) {
      return NextResponse.json({ error: 'Maximum 50 tasks per batch' }, { status: 400 })
    }

    const allowedActions = ['pause', 'resume', 'delete']
    if (!allowedActions.includes(action)) {
      return NextResponse.json({ error: `Invalid action. Allowed: ${allowedActions.join(', ')}` }, { status: 400 })
    }

    let affected = 0

    if (action === 'delete') {
      const { count, error } = await supabase
        .from('monitor_tasks')
        .delete()
        .in('id', task_ids)
        .eq('user_id', user.id)

      if (error) {
        console.error('[POST /api/monitor/tasks/batch] Delete error:', error.message)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      affected = count || 0
    } else {
      const newStatus = action === 'pause' ? 'paused' : 'running'
      const { count, error } = await supabase
        .from('monitor_tasks')
        .update({ status: newStatus })
        .in('id', task_ids)
        .eq('user_id', user.id)

      if (error) {
        console.error('[POST /api/monitor/tasks/batch] Update error:', error.message)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      affected = count || 0
    }

    return NextResponse.json({ success: true, action, affected })
  } catch (err) {
    console.error('[POST /api/monitor/tasks/batch] Exception:', err)
    return NextResponse.json({ error: 'Batch operation failed' }, { status: 500 })
  }
}

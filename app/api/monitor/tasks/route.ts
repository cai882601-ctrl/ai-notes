import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { MonitorTaskInsert } from '@/lib/database.types'
import { computeNextRunAt } from '@/lib/monitor/scheduler'

// GET /api/monitor/tasks - List all monitor tasks for the current user
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { data: tasks, error } = await supabase
      .from('monitor_tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('[GET /api/monitor/tasks] Error:', error.message)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ tasks: tasks || [] })
  } catch (err) {
    console.error('[GET /api/monitor/tasks] Exception:', err)
    return NextResponse.json({ error: 'Failed to fetch monitor tasks' }, { status: 500 })
  }
}

// POST /api/monitor/tasks - Create a new monitor task
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const body = await request.json()
    const { keyword, sources, schedule_type, source_config } = body

    if (!keyword || typeof keyword !== 'string' || keyword.trim().length === 0) {
      return NextResponse.json({ error: 'Keyword is required' }, { status: 400 })
    }

    if (keyword.trim().length > 200) {
      return NextResponse.json({ error: 'Keyword must be 200 characters or fewer' }, { status: 400 })
    }

    const scheduleType = schedule_type || 'daily'
    const nextRunAt = computeNextRunAt(scheduleType)

    const taskData: MonitorTaskInsert = {
      user_id: user.id,
      keyword: keyword.trim(),
      sources: sources || ['search_engine'],
      source_config: source_config || {},
      schedule_type: scheduleType,
      next_run_at: nextRunAt,
    }

    const { data: task, error } = await supabase
      .from('monitor_tasks')
      .insert(taskData)
      .select()
      .single()

    if (error) {
      console.error('[POST /api/monitor/tasks] Error:', error.message)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ task })
  } catch (err) {
    console.error('[POST /api/monitor/tasks] Exception:', err)
    return NextResponse.json({ error: 'Failed to create monitor task' }, { status: 500 })
  }
}

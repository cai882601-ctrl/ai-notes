import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAdapter } from '@/lib/monitor/adapters'
import { hashUrl, normalizeTitle, checkDuplicate } from '@/lib/monitor/dedup'
import { computeNextRunAt } from '@/lib/monitor/scheduler'
import type { MonitorItemInsert } from '@/lib/database.types'

// POST /api/monitor/collect - Trigger collection for due tasks (Cron or manual)
export async function POST(request: NextRequest) {
  try {
    // Verify cron secret or user auth
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    const supabase = await createClient()
    let userId: string | null = null

    // Check for cron secret (Vercel Cron)
    if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
      // Cron-triggered: process all due tasks
      userId = null
    } else {
      // User-triggered: only process user's tasks
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) {
        return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
      }
      userId = user.id
    }

    // Parse optional task_id for manual single-task collection
    const body = await request.json().catch(() => ({}))
    const targetTaskId = body.task_id as string | undefined

    // Find tasks that are due for collection
    let query = supabase
      .from('monitor_tasks')
      .select('*')
      .eq('status', 'running')

    if (targetTaskId) {
      query = query.eq('id', targetTaskId)
    } else {
      query = query.lte('next_run_at', new Date().toISOString())
    }

    if (userId) {
      query = query.eq('user_id', userId)
    }

    const { data: tasks, error: tasksError } = await query

    if (tasksError) {
      console.error('[POST /api/monitor/collect] Tasks query error:', tasksError.message)
      return NextResponse.json({ error: tasksError.message }, { status: 500 })
    }

    if (!tasks || tasks.length === 0) {
      return NextResponse.json({ message: 'No tasks due for collection', collected: 0 })
    }

    const results: Array<{ taskId: string; keyword: string; newItems: number; error?: string }> = []

    for (const task of tasks) {
      try {
        const sources = (task.sources as string[]) || ['search_engine']
        let totalNewItems = 0

        for (const sourceType of sources) {
          const adapter = getAdapter(sourceType)
          if (!adapter) continue

          const sourceConfig = (task.source_config as Record<string, unknown>) || {}
          const result = await adapter.collect(task.keyword, sourceConfig)

          if (result.error) {
            console.error(`[Collect] Adapter ${sourceType} error for "${task.keyword}":`, result.error)
            continue
          }

          if (result.items.length === 0) continue

          // Fetch existing items for dedup
          const { data: existingItems } = await supabase
            .from('monitor_items')
            .select('id, url_hash, title_normalized')
            .eq('task_id', task.id)

          const existing = existingItems || []

          // Process each collected item
          const itemsToInsert: MonitorItemInsert[] = []
          for (const item of result.items) {
            const urlHash = hashUrl(item.url)
            const titleNorm = normalizeTitle(item.title)
            const dedupResult = checkDuplicate(urlHash, titleNorm, existing)

            itemsToInsert.push({
              task_id: task.id,
              user_id: task.user_id,
              title: item.title,
              url: item.url,
              source_name: item.source_name,
              source_type: item.source_type,
              summary: item.summary || null,
              image_url: item.image_url || null,
              url_hash: urlHash,
              title_normalized: titleNorm,
              is_duplicate: dedupResult.isDuplicate,
              duplicate_of: dedupResult.duplicateOf || null,
              published_at: item.published_at || null,
            })

            // Add to existing list for subsequent dedup checks within this batch
            existing.push({ id: 'pending', url_hash: urlHash, title_normalized: titleNorm })
          }

          if (itemsToInsert.length > 0) {
            const { error: insertError } = await supabase
              .from('monitor_items')
              .insert(itemsToInsert)

            if (insertError) {
              console.error(`[Collect] Insert error for task ${task.id}:`, insertError.message)
            } else {
              const newCount = itemsToInsert.filter((i) => !i.is_duplicate).length
              totalNewItems += newCount
            }
          }
        }

        // Update task metadata
        const { error: updateError } = await supabase
          .from('monitor_tasks')
          .update({
            last_collected_at: new Date().toISOString(),
            next_run_at: computeNextRunAt(task.schedule_type),
            item_count: task.item_count + totalNewItems,
          })
          .eq('id', task.id)

        if (updateError) {
          console.error(`[Collect] Update task error for ${task.id}:`, updateError.message)
        }

        results.push({ taskId: task.id, keyword: task.keyword, newItems: totalNewItems })
      } catch (err) {
        console.error(`[Collect] Exception for task ${task.id}:`, err)
        results.push({ taskId: task.id, keyword: task.keyword, newItems: 0, error: (err as Error).message })
      }
    }

    const totalCollected = results.reduce((sum, r) => sum + r.newItems, 0)
    return NextResponse.json({
      message: `Collected ${totalCollected} new items from ${tasks.length} tasks`,
      collected: totalCollected,
      results,
    })
  } catch (err) {
    console.error('[POST /api/monitor/collect] Exception:', err)
    return NextResponse.json({ error: 'Collection failed' }, { status: 500 })
  }
}

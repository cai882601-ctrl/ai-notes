import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAdapter } from '@/lib/monitor/adapters'
import { hashUrl, normalizeTitle, checkDuplicate } from '@/lib/monitor/dedup'
import { computeNextRunAt } from '@/lib/monitor/scheduler'
import type { MonitorItemInsert } from '@/lib/database.types'

// SSE event helper
function sseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

// POST /api/monitor/collect/stream - SSE stream for real-time collection progress
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user }, error: userError } = await supabase.auth.getUser()

  if (userError || !user) {
    return new Response(JSON.stringify({ error: 'Not authenticated' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const body = await request.json().catch(() => ({}))
  const taskId = body.task_id as string | undefined

  if (!taskId) {
    return new Response(JSON.stringify({ error: 'task_id is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Verify task ownership
  const { data: task, error: taskError } = await supabase
    .from('monitor_tasks')
    .select('*')
    .eq('id', taskId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (taskError || !task) {
    return new Response(JSON.stringify({ error: 'Task not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(sseEvent(event, data)))
      }

      try {
        const sources = (task.sources as string[]) || ['search_engine']
        const totalSources = sources.length
        let completedSources = 0
        let totalNewItems = 0

        send('start', {
          taskId: task.id,
          keyword: task.keyword,
          totalSources,
        })

        for (const sourceType of sources) {
          const adapter = getAdapter(sourceType)
          if (!adapter) {
            completedSources++
            send('source_skip', { sourceType, reason: 'Adapter not found' })
            continue
          }

          send('source_start', {
            sourceType,
            adapterName: adapter.name,
            progress: completedSources / totalSources,
          })

          const sourceConfig = (task.source_config as Record<string, unknown>) || {}
          const result = await adapter.collect(task.keyword, sourceConfig)

          if (result.error) {
            completedSources++
            send('source_error', { sourceType, error: result.error, progress: completedSources / totalSources })
            continue
          }

          send('source_fetched', {
            sourceType,
            rawCount: result.items.length,
            progress: completedSources / totalSources,
          })

          if (result.items.length === 0) {
            completedSources++
            send('source_done', { sourceType, newItems: 0, duplicates: 0, progress: completedSources / totalSources })
            continue
          }

          // Dedup
          const { data: existingItems } = await supabase
            .from('monitor_items')
            .select('id, url_hash, title_normalized')
            .eq('task_id', task.id)

          const existing = existingItems || []
          const itemsToInsert: MonitorItemInsert[] = []
          let duplicateCount = 0

          for (const item of result.items) {
            const urlHash = hashUrl(item.url)
            const titleNorm = normalizeTitle(item.title)
            const dedupResult = checkDuplicate(urlHash, titleNorm, existing)

            if (dedupResult.isDuplicate) duplicateCount++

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

            existing.push({ id: 'pending', url_hash: urlHash, title_normalized: titleNorm })
          }

          if (itemsToInsert.length > 0) {
            const { error: insertError } = await supabase
              .from('monitor_items')
              .insert(itemsToInsert)

            if (insertError) {
              send('insert_error', { sourceType, error: insertError.message })
            }
          }

          const newCount = itemsToInsert.filter((i) => !i.is_duplicate).length
          totalNewItems += newCount
          completedSources++

          send('source_done', {
            sourceType,
            newItems: newCount,
            duplicates: duplicateCount,
            progress: completedSources / totalSources,
          })
        }

        // Update task metadata
        await supabase
          .from('monitor_tasks')
          .update({
            last_collected_at: new Date().toISOString(),
            next_run_at: computeNextRunAt(task.schedule_type),
            item_count: task.item_count + totalNewItems,
          })
          .eq('id', task.id)

        send('complete', {
          taskId: task.id,
          totalNewItems,
          progress: 1,
        })
      } catch (err) {
        send('error', { message: (err as Error).message })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}

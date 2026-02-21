import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// POST /api/monitor/reports/[id]/convert - Convert a report to a note
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Get the report
    const { data: report, error: reportError } = await supabase
      .from('monitor_reports')
      .select('*, monitor_tasks(keyword)')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (reportError || !report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 })
    }

    if (report.converted_note_id) {
      return NextResponse.json({ error: 'Report already converted', note_id: report.converted_note_id }, { status: 400 })
    }

    // Get items for the report period
    const { data: items } = await supabase
      .from('monitor_items')
      .select('title, url, source_name, summary, collected_at')
      .eq('task_id', report.task_id)
      .eq('is_duplicate', false)
      .gte('collected_at', report.period_start || '')
      .lte('collected_at', report.period_end || new Date().toISOString())
      .order('collected_at', { ascending: false })
      .limit(50)

    // Build note content
    const taskKeyword = (report.monitor_tasks as { keyword: string } | null)?.keyword || 'Unknown'
    const periodStr = report.period_start
      ? `${new Date(report.period_start).toLocaleDateString()} - ${new Date(report.period_end || '').toLocaleDateString()}`
      : 'All time'

    let content = `# Monitor Report: ${taskKeyword}\n\n`
    content += `> Period: ${periodStr} | Items: ${report.item_count}\n\n`

    if (report.ai_summary) {
      content += `## Summary\n\n${report.ai_summary}\n\n`
    }

    if (items && items.length > 0) {
      content += `## Sources\n\n`
      for (const item of items) {
        content += `- **[${item.title}](${item.url})** — ${item.source_name || 'Unknown'}\n`
        if (item.summary) {
          content += `  ${item.summary}\n`
        }
        content += '\n'
      }
    }

    // Create the note
    const { data: note, error: noteError } = await supabase
      .from('notes')
      .insert({
        title: `Monitor: ${taskKeyword} Report`,
        content,
        user_id: user.id,
      })
      .select()
      .single()

    if (noteError) {
      console.error('[Convert] Note creation error:', noteError.message)
      return NextResponse.json({ error: noteError.message }, { status: 500 })
    }

    // Update report with note reference
    await supabase
      .from('monitor_reports')
      .update({ converted_note_id: note.id })
      .eq('id', id)

    return NextResponse.json({ note_id: note.id })
  } catch (err) {
    console.error('[POST /api/monitor/reports/id/convert] Exception:', err)
    return NextResponse.json({ error: 'Failed to convert report' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// POST /api/monitor/summarize - Generate AI summary for a monitor task
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const body = await request.json()
    const { task_id, period_days = 7 } = body

    if (!task_id) {
      return NextResponse.json({ error: 'task_id is required' }, { status: 400 })
    }

    // Verify task ownership
    const { data: task, error: taskError } = await supabase
      .from('monitor_tasks')
      .select('*')
      .eq('id', task_id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (taskError || !task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    // Get recent items (non-duplicate)
    const periodStart = new Date()
    periodStart.setDate(periodStart.getDate() - period_days)

    const { data: items, error: itemsError } = await supabase
      .from('monitor_items')
      .select('title, url, source_name, summary, published_at, collected_at')
      .eq('task_id', task_id)
      .eq('is_duplicate', false)
      .gte('collected_at', periodStart.toISOString())
      .order('collected_at', { ascending: false })
      .limit(50)

    if (itemsError) {
      return NextResponse.json({ error: itemsError.message }, { status: 500 })
    }

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'No items to summarize' }, { status: 400 })
    }

    // Build prompt for AI
    const itemsList = items
      .map((item, i) => `${i + 1}. [${item.title}](${item.url}) - ${item.source_name || 'Unknown'}\n   ${item.summary || ''}`)
      .join('\n\n')

    const prompt = `You are analyzing recent news and information about "${task.keyword}".
Here are the ${items.length} most recent collected items from the past ${period_days} days:

${itemsList}

Please provide:
1. A concise trend summary (2-3 paragraphs) analyzing the key themes and developments
2. Notable highlights or breaking news
3. Emerging patterns or sentiment

Write in a professional, analytical tone. Format with Markdown.`

    // Call OpenRouter API (same pattern as existing AI features)
    const openrouterKey = process.env.OPENROUTER_API_KEY
    if (!openrouterKey) {
      return NextResponse.json({ error: 'AI service not configured' }, { status: 500 })
    }

    const aiResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openrouterKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3.5-sonnet',
        messages: [
          { role: 'user', content: prompt },
        ],
        max_tokens: 2000,
      }),
    })

    if (!aiResponse.ok) {
      console.error('[Summarize] AI API error:', await aiResponse.text())
      return NextResponse.json({ error: 'AI summary generation failed' }, { status: 500 })
    }

    const aiData = await aiResponse.json()
    const aiSummary = aiData.choices?.[0]?.message?.content || 'Summary generation failed.'

    // Save report
    const periodEnd = new Date()
    const { data: report, error: reportError } = await supabase
      .from('monitor_reports')
      .insert({
        task_id,
        user_id: user.id,
        ai_summary: aiSummary,
        item_count: items.length,
        period_start: periodStart.toISOString(),
        period_end: periodEnd.toISOString(),
      })
      .select()
      .single()

    if (reportError) {
      console.error('[Summarize] Report insert error:', reportError.message)
      return NextResponse.json({ error: reportError.message }, { status: 500 })
    }

    return NextResponse.json({ report })
  } catch (err) {
    console.error('[POST /api/monitor/summarize] Exception:', err)
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 })
  }
}

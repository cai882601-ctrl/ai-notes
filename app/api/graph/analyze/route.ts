import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { extractKeywords } from '@/lib/graph/keywords'

/**
 * POST /api/graph/analyze
 * Analyze all notes and extract/cache keywords
 * This can be called periodically or when viewing the graph
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Parse request body
    const body = await request.json().catch(() => ({}))
    const noteId = body.noteId as string | undefined

    // Fetch notes to analyze
    let query = supabase
      .from('notes')
      .select('id, title, content')
      .eq('user_id', user.id)

    if (noteId) {
      query = query.eq('id', noteId)
    }

    const { data: notes, error: notesError } = await query

    if (notesError) {
      console.error('[Graph Analyze] Error fetching notes:', notesError)
      return NextResponse.json(
        { error: 'Failed to fetch notes' },
        { status: 500 }
      )
    }

    if (!notes || notes.length === 0) {
      return NextResponse.json({
        analyzed: 0,
        message: 'No notes to analyze'
      })
    }

    let analyzedCount = 0
    let keywordsCount = 0

    for (const note of notes) {
      // Skip notes without content
      if (!note.content && !note.title) continue

      // Extract keywords
      const keywords = extractKeywords(note.title, note.content || '', 10)

      if (keywords.length === 0) continue

      // Delete existing keywords for this note
      await supabase
        .from('note_keywords')
        .delete()
        .eq('note_id', note.id)

      // Insert new keywords
      const keywordRows = keywords.map(kw => ({
        note_id: note.id,
        keyword: kw.keyword,
        weight: kw.weight
      }))

      const { error: insertError } = await supabase
        .from('note_keywords')
        .insert(keywordRows)

      if (insertError) {
        console.error(`[Graph Analyze] Error inserting keywords for note ${note.id}:`, insertError)
        continue
      }

      analyzedCount++
      keywordsCount += keywords.length
    }

    return NextResponse.json({
      analyzed: analyzedCount,
      keywords: keywordsCount,
      message: `Analyzed ${analyzedCount} notes, extracted ${keywordsCount} keywords`
    })
  } catch (error) {
    console.error('[Graph Analyze] Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

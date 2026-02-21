import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { extractKeywords } from '@/lib/graph/keywords'
import { buildGraphData, assignNodeColors, type NoteWithKeywords } from '@/lib/graph/relations'

/**
 * GET /api/graph
 * Returns knowledge graph data for the current user's notes
 */
export async function GET(request: Request) {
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

    // Parse query params
    const { searchParams } = new URL(request.url)
    const minStrength = parseFloat(searchParams.get('minStrength') || '0.1')
    const focusNoteId = searchParams.get('focusNote') || null

    // Fetch all notes for the user
    const { data: notes, error: notesError } = await supabase
      .from('notes')
      .select('id, title, content')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (notesError) {
      console.error('[Graph API] Error fetching notes:', notesError)
      return NextResponse.json(
        { error: 'Failed to fetch notes' },
        { status: 500 }
      )
    }

    if (!notes || notes.length === 0) {
      return NextResponse.json({
        nodes: [],
        links: [],
        stats: { totalNotes: 0, totalLinks: 0, avgConnections: 0 }
      })
    }

    // Try to get cached keywords from database
    const { data: cachedKeywords } = await supabase
      .from('note_keywords')
      .select('note_id, keyword, weight')
      .in('note_id', notes.map(n => n.id))

    // Build keyword map from cache
    const keywordMap = new Map<string, { keyword: string; weight: number }[]>()
    if (cachedKeywords) {
      for (const kw of cachedKeywords) {
        if (!keywordMap.has(kw.note_id)) {
          keywordMap.set(kw.note_id, [])
        }
        keywordMap.get(kw.note_id)!.push({
          keyword: kw.keyword,
          weight: kw.weight
        })
      }
    }

    // Build notes with keywords (use cache or extract on-the-fly)
    const notesWithKeywords: NoteWithKeywords[] = notes.map(note => {
      const cached = keywordMap.get(note.id)
      const keywords = cached && cached.length > 0
        ? cached
        : extractKeywords(note.title, note.content || '')

      return {
        id: note.id,
        title: note.title,
        content: note.content,
        keywords
      }
    })

    // Build graph data
    let graphData = buildGraphData(notesWithKeywords, minStrength)

    // Apply colors
    graphData = assignNodeColors(graphData)

    // If focusing on a specific note, filter the graph
    if (focusNoteId) {
      const { filterGraphByNode } = await import('@/lib/graph/relations')
      graphData = filterGraphByNode(graphData, focusNoteId, 2)
    }

    // Calculate stats
    const stats = {
      totalNotes: graphData.nodes.length,
      totalLinks: graphData.links.length,
      avgConnections: graphData.nodes.length > 0
        ? Math.round((graphData.links.length * 2 / graphData.nodes.length) * 10) / 10
        : 0
    }

    return NextResponse.json({
      ...graphData,
      stats
    })
  } catch (error) {
    console.error('[Graph API] Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

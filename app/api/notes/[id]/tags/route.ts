import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface RouteParams {
  params: Promise<{ id: string }>
}

/**
 * GET /api/notes/[id]/tags
 * Get all tags for a specific note
 */
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id: noteId } = await params
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // First verify the note belongs to the user
    const { data: note } = await supabase
      .from('notes')
      .select('id')
      .eq('id', noteId)
      .eq('user_id', user.id)
      .single()

    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 })
    }

    // Get tags for this note
    const { data: noteTags, error } = await supabase
      .from('note_tags')
      .select('tag_id, tags(*)')
      .eq('note_id', noteId)

    if (error) {
      console.error('[Note Tags API] Error fetching tags:', error)
      return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 })
    }

    const tags = noteTags?.map(nt => nt.tags).filter(Boolean) || []

    return NextResponse.json({ tags })
  } catch (error) {
    console.error('[Note Tags API] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * POST /api/notes/[id]/tags
 * Add a tag to a note (create tag if doesn't exist)
 */
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id: noteId } = await params
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify note belongs to user
    const { data: note } = await supabase
      .from('notes')
      .select('id')
      .eq('id', noteId)
      .eq('user_id', user.id)
      .single()

    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 })
    }

    const body = await request.json()
    const { tagId, tagName, tagColor } = body

    let finalTagId = tagId

    // If tagName is provided instead of tagId, create or find the tag
    if (!finalTagId && tagName) {
      // Try to find existing tag
      const { data: existingTag } = await supabase
        .from('tags')
        .select('id')
        .eq('user_id', user.id)
        .eq('name', tagName.trim())
        .single()

      if (existingTag) {
        finalTagId = existingTag.id
      } else {
        // Create new tag
        const { data: newTag, error: createError } = await supabase
          .from('tags')
          .insert({
            user_id: user.id,
            name: tagName.trim(),
            color: tagColor || '#22c55e'
          })
          .select()
          .single()

        if (createError) {
          console.error('[Note Tags API] Error creating tag:', createError)
          return NextResponse.json({ error: 'Failed to create tag' }, { status: 500 })
        }

        finalTagId = newTag.id
      }
    }

    if (!finalTagId) {
      return NextResponse.json({ error: 'Tag ID or name is required' }, { status: 400 })
    }

    // Add tag to note
    const { error: linkError } = await supabase
      .from('note_tags')
      .insert({
        note_id: noteId,
        tag_id: finalTagId
      })

    if (linkError) {
      // Ignore duplicate key error (tag already added)
      if (linkError.code !== '23505') {
        console.error('[Note Tags API] Error adding tag:', linkError)
        return NextResponse.json({ error: 'Failed to add tag' }, { status: 500 })
      }
    }

    // Return the tag
    const { data: tag } = await supabase
      .from('tags')
      .select('*')
      .eq('id', finalTagId)
      .single()

    return NextResponse.json({ tag }, { status: 201 })
  } catch (error) {
    console.error('[Note Tags API] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * DELETE /api/notes/[id]/tags
 * Remove a tag from a note
 */
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id: noteId } = await params
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify note belongs to user
    const { data: note } = await supabase
      .from('notes')
      .select('id')
      .eq('id', noteId)
      .eq('user_id', user.id)
      .single()

    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const tagId = searchParams.get('tagId')

    if (!tagId) {
      return NextResponse.json({ error: 'Tag ID is required' }, { status: 400 })
    }

    const { error } = await supabase
      .from('note_tags')
      .delete()
      .eq('note_id', noteId)
      .eq('tag_id', tagId)

    if (error) {
      console.error('[Note Tags API] Error removing tag:', error)
      return NextResponse.json({ error: 'Failed to remove tag' }, { status: 500 })
    }

    // Auto-cleanup: Check if tag is still used by any notes
    const { data: remainingLinks, error: checkError } = await supabase
      .from('note_tags')
      .select('note_id')
      .eq('tag_id', tagId)
      .limit(1)

    if (!checkError && (!remainingLinks || remainingLinks.length === 0)) {
      // Tag is orphaned, delete it
      await supabase
        .from('tags')
        .delete()
        .eq('id', tagId)
        .eq('user_id', user.id)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[Note Tags API] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

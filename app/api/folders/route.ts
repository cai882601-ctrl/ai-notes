import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { rateLimit } from '@/lib/rate-limit'

const limiter = rateLimit({ interval: 60_000, uniqueTokenPerInterval: 500 })

/**
 * GET /api/folders
 * Get all folders for the current user
 * Note: Returns empty array if folders table doesn't exist yet
 */
export async function GET() {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: folders, error } = await supabase
      .from('folders')
      .select('*')
      .eq('user_id', user.id)
      .order('name', { ascending: true })

    if (error) {
      // Table might not exist yet - return empty array
      if (error.code === '42P01' || error.code === 'PGRST116') {
        return NextResponse.json({ folders: [] })
      }
      console.error('[Folders API] Error fetching folders:', error)
      return NextResponse.json({ folders: [] }) // Graceful fallback
    }

    return NextResponse.json({ folders: folders || [] })
  } catch (error) {
    console.error('[Folders API] Error:', error)
    return NextResponse.json({ folders: [] }) // Graceful fallback
  }
}

/**
 * POST /api/folders
 * Create a new folder
 */
export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'anonymous'
    const { success } = limiter.check(20, ip)
    if (!success) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, parent_id } = body

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Folder name is required' }, { status: 400 })
    }

    const { data: folder, error } = await supabase
      .from('folders')
      .insert({
        user_id: user.id,
        name: name.trim(),
        parent_id: parent_id || null
      })
      .select()
      .single()

    if (error) {
      // Handle case where table doesn't exist
      if (error.code === '42P01') {
        return NextResponse.json({
          error: 'Folders feature is being set up. Please try again later.',
          code: 'TABLE_NOT_FOUND'
        }, { status: 503 })
      }
      if (error.code === '23505') {
        return NextResponse.json({ error: 'Folder already exists' }, { status: 409 })
      }
      console.error('[Folders API] Error creating folder:', error)
      return NextResponse.json({ error: 'Failed to create folder' }, { status: 500 })
    }

    return NextResponse.json({ folder }, { status: 201 })
  } catch (error) {
    console.error('[Folders API] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * PUT /api/folders
 * Update a folder
 */
export async function PUT(request: Request) {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { id, name, parent_id } = body

    if (!id) {
      return NextResponse.json({ error: 'Folder ID is required' }, { status: 400 })
    }

    const updates: { name?: string; parent_id?: string | null } = {}
    if (name) updates.name = name.trim()
    if (parent_id !== undefined) updates.parent_id = parent_id

    const { data: folder, error } = await supabase
      .from('folders')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('[Folders API] Error updating folder:', error)
      return NextResponse.json({ error: 'Failed to update folder' }, { status: 500 })
    }

    return NextResponse.json({ folder })
  } catch (error) {
    console.error('[Folders API] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * DELETE /api/folders
 * Delete a folder
 */
export async function DELETE(request: Request) {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Folder ID is required' }, { status: 400 })
    }

    // First, move all notes in this folder to "unsorted" (null folder_id)
    await supabase
      .from('notes')
      .update({ folder_id: null })
      .eq('folder_id', id)
      .eq('user_id', user.id)

    // Then delete the folder
    const { error } = await supabase
      .from('folders')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('[Folders API] Error deleting folder:', error)
      return NextResponse.json({ error: 'Failed to delete folder' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[Folders API] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

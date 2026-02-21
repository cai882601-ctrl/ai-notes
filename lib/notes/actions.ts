'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Note, NoteInsert, NoteUpdate, NoteStyleConfig, PageWidth } from '@/lib/database.types'

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string }

/**
 * Trigger embedding generation for a note (fire and forget)
 * This runs asynchronously without blocking the main operation
 */
async function triggerEmbeddingGeneration(noteId: string): Promise<void> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    // Fire and forget - don't await
    fetch(`${baseUrl}/api/ai/embedding`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ noteId }),
    }).catch((err) => {
      console.error('[Embedding Trigger] Failed:', err)
    })
  } catch (err) {
    console.error('[Embedding Trigger] Error:', err)
  }
}

// Get all notes for the current user
export async function getNotes(): Promise<ActionResult<Note[]>> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const { data: notes, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (error) {
      console.error('[getNotes] Error:', error.message)
      return { success: false, error: error.message }
    }

    return { success: true, data: notes || [] }
  } catch (err) {
    console.error('[getNotes] Exception:', err)
    return { success: false, error: 'Failed to fetch notes' }
  }
}

// Get a single note by ID
export async function getNote(id: string): Promise<ActionResult<Note | null>> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const { data: note, error } = await supabase
      .from('notes')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) {
      console.error('[getNote] Error:', error.message)
      return { success: false, error: error.message }
    }

    return { success: true, data: note }
  } catch (err) {
    console.error('[getNote] Exception:', err)
    return { success: false, error: 'Failed to fetch note' }
  }
}

// Get child notes for a given parent
export async function getChildNotes(parentId: string): Promise<ActionResult<Note[]>> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const { data: notes, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', user.id)
      .eq('parent_note_id', parentId)
      .order('updated_at', { ascending: false })

    if (error) {
      console.error('[getChildNotes] Error:', error.message)
      return { success: false, error: error.message }
    }

    return { success: true, data: notes || [] }
  } catch (err) {
    console.error('[getChildNotes] Exception:', err)
    return { success: false, error: 'Failed to fetch child notes' }
  }
}

// Create a new note
export async function createNote(data: {
  title: string
  content: string
  folder_id?: string | null
  parent_note_id?: string | null
}): Promise<ActionResult<Note>> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const noteData: NoteInsert = {
      title: data.title || 'Untitled',
      content: data.content || '',
      user_id: user.id,
      // Only set folder_id if it's a valid string (not null/undefined)
      ...(data.folder_id ? { folder_id: data.folder_id } : {}),
      ...(data.parent_note_id ? { parent_note_id: data.parent_note_id } : {}),
    }

    const { data: note, error } = await supabase
      .from('notes')
      .insert(noteData)
      .select()
      .single()

    if (error) {
      console.error('[createNote] Error:', error.message)
      return { success: false, error: error.message }
    }

    // Trigger embedding generation asynchronously
    triggerEmbeddingGeneration(note.id)

    revalidatePath('/dashboard')
    return { success: true, data: note }
  } catch (err) {
    console.error('[createNote] Exception:', err)
    return { success: false, error: 'Failed to create note' }
  }
}

// Update an existing note
export async function updateNote(
  id: string,
  data: { title?: string; content?: string }
): Promise<ActionResult<Note>> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const updateData: NoteUpdate = {
      ...data,
      updated_at: new Date().toISOString(),
    }

    const { data: note, error } = await supabase
      .from('notes')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('[updateNote] Error:', error.message)
      return { success: false, error: error.message }
    }

    // Trigger embedding regeneration if content changed
    if (data.content !== undefined) {
      triggerEmbeddingGeneration(id)
    }

    revalidatePath('/dashboard')
    revalidatePath(`/note/${id}`)
    return { success: true, data: note }
  } catch (err) {
    console.error('[updateNote] Exception:', err)
    return { success: false, error: 'Failed to update note' }
  }
}

// Delete a note
export async function deleteNote(id: string): Promise<ActionResult<void>> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('[deleteNote] Error:', error.message)
      return { success: false, error: error.message }
    }

    revalidatePath('/dashboard')
    return { success: true, data: undefined }
  } catch (err) {
    console.error('[deleteNote] Exception:', err)
    return { success: false, error: 'Failed to delete note' }
  }
}

// Update note style configuration
export async function updateNoteStyle(
  id: string,
  styleConfig: NoteStyleConfig
): Promise<ActionResult<Note>> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const { data: note, error } = await supabase
      .from('notes')
      .update({
        style_config: styleConfig as unknown as NoteUpdate['style_config'],
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('[updateNoteStyle] Error:', error.message)
      return { success: false, error: error.message }
    }

    revalidatePath(`/note/${id}`)
    return { success: true, data: note }
  } catch (err) {
    console.error('[updateNoteStyle] Exception:', err)
    return { success: false, error: 'Failed to update note style' }
  }
}

// Update note cover image
export async function updateNoteCover(
  id: string,
  coverImage: string | null
): Promise<ActionResult<Note>> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const { data: note, error } = await supabase
      .from('notes')
      .update({
        cover_image: coverImage,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('[updateNoteCover] Error:', error.message)
      return { success: false, error: error.message }
    }

    revalidatePath(`/note/${id}`)
    return { success: true, data: note }
  } catch (err) {
    console.error('[updateNoteCover] Exception:', err)
    return { success: false, error: 'Failed to update note cover' }
  }
}

// Update note page width
export async function updateNotePageWidth(
  id: string,
  pageWidth: PageWidth
): Promise<ActionResult<Note>> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const { data: note, error } = await supabase
      .from('notes')
      .update({
        page_width: pageWidth,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('[updateNotePageWidth] Error:', error.message)
      return { success: false, error: error.message }
    }

    revalidatePath(`/note/${id}`)
    return { success: true, data: note }
  } catch (err) {
    console.error('[updateNotePageWidth] Exception:', err)
    return { success: false, error: 'Failed to update page width' }
  }
}

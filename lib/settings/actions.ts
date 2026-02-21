'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

/**
 * Update user profile (display name)
 */
export async function updateProfile(displayName: string): Promise<{
  success: boolean
  error?: string
}> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { success: false, error: 'Unauthorized' }
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: displayName.trim(),
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)

    if (error) {
      console.error('[Settings] Error updating profile:', error)
      return { success: false, error: 'Failed to update profile' }
    }

    revalidatePath('/settings')
    revalidatePath('/dashboard')

    return { success: true }
  } catch (error) {
    console.error('[Settings] Error:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

/**
 * Delete all notes for the current user
 */
export async function deleteAllNotes(): Promise<{
  success: boolean
  count?: number
  error?: string
}> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { success: false, error: 'Unauthorized' }
    }

    // First get count
    const { count } = await supabase
      .from('notes')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)

    // Delete all notes (cascades to note_tags, note_keywords, note_relations)
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('user_id', user.id)

    if (error) {
      console.error('[Settings] Error deleting notes:', error)
      return { success: false, error: 'Failed to delete notes' }
    }

    // Also delete orphaned tags
    await supabase
      .from('tags')
      .delete()
      .eq('user_id', user.id)

    revalidatePath('/dashboard')

    return { success: true, count: count || 0 }
  } catch (error) {
    console.error('[Settings] Error:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

/**
 * Delete user account and all associated data
 */
export async function deleteAccount(): Promise<{
  success: boolean
  error?: string
}> {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { success: false, error: 'Unauthorized' }
    }

    // Delete all user data first
    // Notes (cascades to note_tags, note_keywords, note_relations)
    await supabase
      .from('notes')
      .delete()
      .eq('user_id', user.id)

    // Tags
    await supabase
      .from('tags')
      .delete()
      .eq('user_id', user.id)

    // Profile
    await supabase
      .from('profiles')
      .delete()
      .eq('id', user.id)

    // Sign out
    await supabase.auth.signOut()

    // Note: Actually deleting the auth user requires admin API
    // For now, we just delete all data and sign out

    return { success: true }
  } catch (error) {
    console.error('[Settings] Error:', error)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

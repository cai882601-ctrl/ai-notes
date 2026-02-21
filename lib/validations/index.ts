import { z } from 'zod'

// Profile validation schema
export const profileSchema = z.object({
  displayName: z
    .string()
    .min(1, 'Display name is required')
    .max(50, 'Display name must be less than 50 characters')
    .trim(),
})

export type ProfileFormData = z.infer<typeof profileSchema>

// Note validation schema
export const noteSchema = z.object({
  title: z
    .string()
    .max(200, 'Title must be less than 200 characters')
    .trim()
    .optional(),
  content: z.string().optional(),
})

export type NoteFormData = z.infer<typeof noteSchema>

// Tag validation schema
export const tagSchema = z.object({
  name: z
    .string()
    .min(1, 'Tag name is required')
    .max(30, 'Tag name must be less than 30 characters')
    .trim(),
})

export type TagFormData = z.infer<typeof tagSchema>

// Folder validation schema
export const folderSchema = z.object({
  name: z
    .string()
    .min(1, 'Folder name is required')
    .max(50, 'Folder name must be less than 50 characters')
    .trim(),
})

export type FolderFormData = z.infer<typeof folderSchema>

// Delete confirmation schema
export const deleteConfirmSchema = z.object({
  confirmText: z.literal('DELETE', {
    message: 'Please type DELETE to confirm',
  }),
})

export type DeleteConfirmFormData = z.infer<typeof deleteConfirmSchema>

// AI Chat message schema
export const chatMessageSchema = z.object({
  message: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(4000, 'Message is too long'),
})

export type ChatMessageFormData = z.infer<typeof chatMessageSchema>

import { describe, it, expect } from 'vitest'
import { noteSchema, tagSchema, folderSchema, profileSchema } from '@/lib/validations'

describe('noteSchema', () => {
  it('validates a correct note', () => {
    const result = noteSchema.safeParse({ title: 'Test', content: 'Content' })
    expect(result.success).toBe(true)
  })

  it('allows optional title and content', () => {
    const result = noteSchema.safeParse({})
    expect(result.success).toBe(true)
  })

  it('rejects title over 200 characters', () => {
    const result = noteSchema.safeParse({ title: 'a'.repeat(201) })
    expect(result.success).toBe(false)
  })
})

describe('tagSchema', () => {
  it('validates a correct tag', () => {
    const result = tagSchema.safeParse({ name: 'important' })
    expect(result.success).toBe(true)
  })

  it('rejects empty tag name', () => {
    const result = tagSchema.safeParse({ name: '' })
    expect(result.success).toBe(false)
  })

  it('rejects tag name over 30 characters', () => {
    const result = tagSchema.safeParse({ name: 'a'.repeat(31) })
    expect(result.success).toBe(false)
  })
})

describe('folderSchema', () => {
  it('validates a correct folder', () => {
    const result = folderSchema.safeParse({ name: 'My Folder' })
    expect(result.success).toBe(true)
  })

  it('rejects empty folder name', () => {
    const result = folderSchema.safeParse({ name: '' })
    expect(result.success).toBe(false)
  })
})

describe('profileSchema', () => {
  it('validates a correct profile', () => {
    const result = profileSchema.safeParse({ displayName: 'John' })
    expect(result.success).toBe(true)
  })

  it('rejects empty display name', () => {
    const result = profileSchema.safeParse({ displayName: '' })
    expect(result.success).toBe(false)
  })
})

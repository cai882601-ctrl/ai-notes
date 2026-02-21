/**
 * RAG (Retrieval Augmented Generation) utilities
 * For Ask Your Notes feature
 */

import { createClient } from '@/lib/supabase/server'
import { generateEmbedding, formatEmbeddingForPgVector } from './embedding'

export interface MatchedNote {
  id: string
  title: string
  content: string
  similarity: number
  updated_at: string
}

export interface RAGContext {
  query: string
  matchedNotes: MatchedNote[]
  totalNotesSearched: number
}

/**
 * Search notes by semantic similarity
 */
export async function searchNotesBySimilarity(
  query: string,
  userId: string,
  options: {
    topK?: number
    threshold?: number
  } = {}
): Promise<MatchedNote[]> {
  const { topK = 5, threshold = 0.3 } = options // Lowered default threshold

  // Generate embedding for the query
  console.log('[RAG] Generating embedding for query:', query.slice(0, 50))
  const { embedding } = await generateEmbedding(query)
  console.log('[RAG] Embedding generated, dimensions:', embedding.length)

  // Search using Supabase RPC function
  const supabase = await createClient()

  console.log('[RAG] Calling match_notes with userId:', userId, 'threshold:', threshold)
  const { data, error } = await supabase.rpc('match_notes', {
    query_embedding: formatEmbeddingForPgVector(embedding),
    match_threshold: threshold,
    match_count: topK,
    target_user_id: userId,
  })

  if (error) {
    console.error('[RAG] Search error:', error)
    throw new Error(`Failed to search notes: ${error.message}`)
  }

  console.log('[RAG] Found', data?.length || 0, 'matching notes')

  return (data || []).map((note: MatchedNote) => ({
    id: note.id,
    title: note.title,
    content: note.content,
    similarity: note.similarity,
    updated_at: note.updated_at,
  }))
}

/**
 * Build RAG prompt for LLM
 */
export function buildRAGPrompt(context: RAGContext): string {
  const { query, matchedNotes } = context

  if (matchedNotes.length === 0) {
    return `You are a helpful AI assistant. The user asked about their notes, but no relevant notes were found.

User question: ${query}

Please let the user know that you couldn't find any relevant notes matching their query, and suggest they try a different search term or check if they have notes on this topic.`
  }

  const notesContext = matchedNotes
    .map(
      (note, index) =>
        `### Note ${index + 1}: ${note.title}
(Last updated: ${new Date(note.updated_at).toLocaleDateString()}, Relevance: ${Math.round(note.similarity * 100)}%)

${note.content}

---`
    )
    .join('\n\n')

  return `You are a knowledge assistant helping the user explore their personal notes. Answer questions based on the provided notes.

## User's Relevant Notes:

${notesContext}

## User Question:
${query}

## Instructions:
1. Answer based on the notes above
2. If the notes don't contain relevant information, say so clearly
3. When referencing information, mention which note it came from using format: [Source: "Note Title"]
4. Be concise and helpful
5. Use the same language as the user's question`
}

/**
 * Generate excerpt from content (first ~200 chars)
 */
export function generateExcerpt(content: string, maxLength: number = 200): string {
  if (content.length <= maxLength) return content

  // Try to cut at a sentence or word boundary
  const truncated = content.slice(0, maxLength)
  const lastSpace = truncated.lastIndexOf(' ')

  if (lastSpace > maxLength * 0.8) {
    return truncated.slice(0, lastSpace) + '...'
  }

  return truncated + '...'
}

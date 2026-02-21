/**
 * Embedding utilities for Ask Your Notes feature
 * Uses OpenRouter API with text-embedding-3-small model
 */

const OPENROUTER_EMBEDDING_URL = 'https://openrouter.ai/api/v1/embeddings'
const EMBEDDING_MODEL = 'openai/text-embedding-3-small'
const EMBEDDING_DIMENSIONS = 1536

export interface EmbeddingResult {
  embedding: number[]
  usage: {
    prompt_tokens: number
    total_tokens: number
  }
}

/**
 * Generate embedding for text content
 */
export async function generateEmbedding(text: string): Promise<EmbeddingResult> {
  const apiKey = process.env.OPENROUTER_API_KEY

  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured')
  }

  // Truncate text if too long (max ~8000 tokens for safety)
  const truncatedText = text.slice(0, 30000)

  const response = await fetch(OPENROUTER_EMBEDDING_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'AI Notes - Embeddings',
    },
    body: JSON.stringify({
      model: EMBEDDING_MODEL,
      input: truncatedText,
      dimensions: EMBEDDING_DIMENSIONS,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    console.error('[Embedding] OpenRouter error:', response.status, error)
    throw new Error(`Embedding API error: ${response.status}`)
  }

  const data = await response.json()

  return {
    embedding: data.data[0].embedding,
    usage: data.usage,
  }
}

/**
 * Generate embedding for a note (title + content)
 */
export async function generateNoteEmbedding(
  title: string,
  content: string
): Promise<EmbeddingResult> {
  // Combine title and content for better semantic representation
  const text = `${title}\n\n${content}`
  return generateEmbedding(text)
}

/**
 * Format embedding array for Supabase pgvector
 */
export function formatEmbeddingForPgVector(embedding: number[]): string {
  return `[${embedding.join(',')}]`
}

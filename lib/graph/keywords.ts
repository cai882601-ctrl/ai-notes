/**
 * Keyword extraction algorithm for Knowledge Graph
 * Uses TF-based extraction with stop word filtering
 */

// Common English stop words
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
  'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'ought',
  'used', 'it', 'its', 'this', 'that', 'these', 'those', 'i', 'you', 'he',
  'she', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your',
  'his', 'her', 'our', 'their', 'what', 'which', 'who', 'whom', 'where',
  'when', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more',
  'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own',
  'same', 'so', 'than', 'too', 'very', 'just', 'also', 'now', 'here',
  'there', 'then', 'once', 'if', 'because', 'until', 'while', 'about',
  'against', 'between', 'into', 'through', 'during', 'before', 'after',
  'above', 'below', 'up', 'down', 'out', 'off', 'over', 'under', 'again',
  'further', 'am', 'being', 'having', 'doing', 'get', 'got', 'getting',
  'make', 'made', 'making', 'let', 'lets', 'put', 'say', 'said', 'says',
  'go', 'goes', 'going', 'went', 'come', 'comes', 'coming', 'came',
  'take', 'takes', 'taking', 'took', 'see', 'sees', 'seeing', 'saw',
  'know', 'knows', 'knowing', 'knew', 'think', 'thinks', 'thinking', 'thought',
  'want', 'wants', 'wanting', 'wanted', 'use', 'uses', 'using',
  'find', 'finds', 'finding', 'found', 'give', 'gives', 'giving', 'gave',
  'tell', 'tells', 'telling', 'told', 'work', 'works', 'working', 'worked',
  'call', 'calls', 'calling', 'called', 'try', 'tries', 'trying', 'tried',
  'ask', 'asks', 'asking', 'asked', 'seem', 'seems', 'seeming', 'seemed',
  'feel', 'feels', 'feeling', 'felt', 'become', 'becomes', 'becoming', 'became',
  'leave', 'leaves', 'leaving', 'left', 'begin', 'begins', 'beginning', 'began',
  'like', 'likes', 'liking', 'liked', 'thing', 'things', 'time', 'times',
  'way', 'ways', 'day', 'days', 'year', 'years', 'good', 'new', 'first',
  'last', 'long', 'great', 'little', 'own', 'old', 'right', 'big', 'high',
  'different', 'small', 'large', 'next', 'early', 'young', 'important',
  'public', 'bad', 'same', 'able', 'even', 'much', 'well', 'back', 'still',
])

// Common Chinese stop words
const CHINESE_STOP_WORDS = new Set([
  '的', '了', '和', '是', '就', '都', '而', '及', '与', '着',
  '或', '一个', '没有', '我们', '你们', '他们', '它们', '这个', '那个',
  '这些', '那些', '什么', '怎么', '为什么', '哪里', '谁', '哪个',
  '可以', '因为', '所以', '但是', '如果', '虽然', '不过', '然后',
  '这样', '那样', '已经', '正在', '将要', '可能', '应该', '必须',
  '需要', '想要', '能够', '不能', '很', '非常', '比较', '更',
  '最', '太', '真', '又', '也', '还', '再', '才', '只', '向',
  '从', '到', '在', '把', '被', '给', '让', '用', '对', '关于',
])

export interface ExtractedKeyword {
  keyword: string
  weight: number
}

/**
 * Extract keywords from text content
 * @param title Note title (weighted higher)
 * @param content Note content
 * @param maxKeywords Maximum number of keywords to return
 * @returns Array of keywords with weights
 */
export function extractKeywords(
  title: string,
  content: string,
  maxKeywords: number = 10
): ExtractedKeyword[] {
  const wordFreq = new Map<string, number>()

  // Process title (weight: 3x)
  const titleWords = tokenize(title)
  for (const word of titleWords) {
    if (isValidKeyword(word)) {
      wordFreq.set(word, (wordFreq.get(word) || 0) + 3)
    }
  }

  // Process content (weight: 1x)
  const contentWords = tokenize(content)
  for (const word of contentWords) {
    if (isValidKeyword(word)) {
      wordFreq.set(word, (wordFreq.get(word) || 0) + 1)
    }
  }

  // Sort by frequency and take top keywords
  const sorted = Array.from(wordFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxKeywords)

  // Normalize weights to 0-1 range
  const maxWeight = sorted[0]?.[1] || 1

  return sorted.map(([keyword, freq]) => ({
    keyword,
    weight: Math.round((freq / maxWeight) * 100) / 100
  }))
}

/**
 * Tokenize text into words
 * Handles both English and Chinese text
 */
function tokenize(text: string): string[] {
  if (!text) return []

  // Remove markdown formatting
  const cleaned = text
    .replace(/```[\s\S]*?```/g, '') // code blocks
    .replace(/`[^`]+`/g, '') // inline code
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // links
    .replace(/[#*_~\[\](){}|\\/<>]/g, ' ') // special chars
    .replace(/https?:\/\/\S+/g, '') // URLs
    .toLowerCase()

  // Split by whitespace and punctuation
  const words = cleaned.split(/[\s,.!?;:'"，。！？；：""''、\n\r\t]+/)

  // Also extract Chinese characters as individual words or phrases
  const chineseMatches = cleaned.match(/[\u4e00-\u9fa5]+/g) || []

  return [...words, ...chineseMatches].filter(w => w.length > 0)
}

/**
 * Check if a word is a valid keyword
 */
function isValidKeyword(word: string): boolean {
  // Too short or too long
  if (word.length < 2 || word.length > 30) return false

  // Is a number
  if (/^\d+$/.test(word)) return false

  // Is a stop word
  if (STOP_WORDS.has(word) || CHINESE_STOP_WORDS.has(word)) return false

  return true
}

/**
 * Calculate similarity between two sets of keywords
 * Uses Jaccard similarity coefficient
 */
export function calculateKeywordSimilarity(
  keywords1: ExtractedKeyword[],
  keywords2: ExtractedKeyword[]
): { similarity: number; commonKeywords: string[] } {
  const set1 = new Set(keywords1.map(k => k.keyword))
  const set2 = new Set(keywords2.map(k => k.keyword))

  const intersection = new Set([...set1].filter(k => set2.has(k)))
  const union = new Set([...set1, ...set2])

  const commonKeywords = Array.from(intersection)
  const similarity = union.size > 0 ? intersection.size / union.size : 0

  return {
    similarity: Math.round(similarity * 100) / 100,
    commonKeywords
  }
}

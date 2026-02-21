/**
 * Relation calculation logic for Knowledge Graph
 * Computes relationships between notes based on shared keywords
 */

import type { ExtractedKeyword } from './keywords'

export interface GraphNode {
  id: string
  title: string
  keywords: string[]
  size: number // Based on content length or connections
  color?: string
}

export interface GraphLink {
  source: string
  target: string
  strength: number
  commonKeywords: string[]
}

export interface GraphData {
  nodes: GraphNode[]
  links: GraphLink[]
}

export interface NoteWithKeywords {
  id: string
  title: string
  content: string | null
  keywords: ExtractedKeyword[]
}

/**
 * Build graph data from notes with keywords
 * @param notes Array of notes with extracted keywords
 * @param minStrength Minimum relationship strength to include (0-1)
 * @returns Graph data with nodes and links
 */
export function buildGraphData(
  notes: NoteWithKeywords[],
  minStrength: number = 0.1
): GraphData {
  // Create nodes
  const nodes: GraphNode[] = notes.map(note => ({
    id: note.id,
    title: note.title || 'Untitled',
    keywords: note.keywords.slice(0, 5).map(k => k.keyword),
    size: calculateNodeSize(note.content?.length || 0, note.keywords.length)
  }))

  // Calculate links between all pairs of notes
  const links: GraphLink[] = []

  for (let i = 0; i < notes.length; i++) {
    for (let j = i + 1; j < notes.length; j++) {
      const noteA = notes[i]
      const noteB = notes[j]

      const { strength, commonKeywords } = calculateRelationStrength(
        noteA.keywords,
        noteB.keywords
      )

      if (strength >= minStrength && commonKeywords.length > 0) {
        links.push({
          source: noteA.id,
          target: noteB.id,
          strength,
          commonKeywords
        })
      }
    }
  }

  return { nodes, links }
}

/**
 * Calculate node size based on content length and keyword count
 */
function calculateNodeSize(contentLength: number, keywordCount: number): number {
  // Base size
  let size = 5

  // Increase based on content length (max +10)
  size += Math.min(10, Math.floor(contentLength / 500))

  // Increase based on keyword count (max +5)
  size += Math.min(5, keywordCount)

  return size
}

/**
 * Calculate relationship strength between two notes based on shared keywords
 * Uses weighted Jaccard similarity
 */
function calculateRelationStrength(
  keywords1: ExtractedKeyword[],
  keywords2: ExtractedKeyword[]
): { strength: number; commonKeywords: string[] } {
  if (keywords1.length === 0 || keywords2.length === 0) {
    return { strength: 0, commonKeywords: [] }
  }

  // Create weighted maps
  const map1 = new Map(keywords1.map(k => [k.keyword, k.weight]))
  const map2 = new Map(keywords2.map(k => [k.keyword, k.weight]))

  // Find common keywords
  const commonKeywords: string[] = []
  let intersectionScore = 0

  for (const [keyword, weight1] of map1) {
    const weight2 = map2.get(keyword)
    if (weight2 !== undefined) {
      commonKeywords.push(keyword)
      // Use minimum weight for intersection
      intersectionScore += Math.min(weight1, weight2)
    }
  }

  // Calculate union score
  const allKeywords = new Set([...map1.keys(), ...map2.keys()])
  let unionScore = 0

  for (const keyword of allKeywords) {
    const weight1 = map1.get(keyword) || 0
    const weight2 = map2.get(keyword) || 0
    // Use maximum weight for union
    unionScore += Math.max(weight1, weight2)
  }

  const strength = unionScore > 0 ? intersectionScore / unionScore : 0

  return {
    strength: Math.round(strength * 100) / 100,
    commonKeywords
  }
}

/**
 * Assign colors to nodes based on their primary keyword cluster
 */
export function assignNodeColors(data: GraphData): GraphData {
  const colors = [
    '#22c55e', // green (primary)
    '#3b82f6', // blue
    '#f59e0b', // amber
    '#ec4899', // pink
    '#8b5cf6', // violet
    '#06b6d4', // cyan
    '#ef4444', // red
    '#10b981', // emerald
  ]

  // Simple: assign colors based on node index
  // Could be improved with clustering algorithm
  const coloredNodes = data.nodes.map((node, index) => ({
    ...node,
    color: colors[index % colors.length]
  }))

  return {
    ...data,
    nodes: coloredNodes
  }
}

/**
 * Filter graph to show only relevant connections
 * Useful for focusing on a specific note
 */
export function filterGraphByNode(
  data: GraphData,
  focusNodeId: string,
  depth: number = 1
): GraphData {
  const connectedIds = new Set<string>([focusNodeId])
  const relevantLinks: GraphLink[] = []

  // Find all nodes connected within specified depth
  for (let d = 0; d < depth; d++) {
    const currentIds = new Set(connectedIds)

    for (const link of data.links) {
      if (currentIds.has(link.source) || currentIds.has(link.target)) {
        connectedIds.add(link.source)
        connectedIds.add(link.target)
      }
    }
  }

  // Filter links to only those between connected nodes
  for (const link of data.links) {
    if (connectedIds.has(link.source) && connectedIds.has(link.target)) {
      relevantLinks.push(link)
    }
  }

  // Filter nodes
  const filteredNodes = data.nodes.filter(node => connectedIds.has(node.id))

  return {
    nodes: filteredNodes,
    links: relevantLinks
  }
}

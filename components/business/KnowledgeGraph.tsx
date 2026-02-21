'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Loader2, RefreshCw, ZoomIn, ZoomOut, Maximize2, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/utils'

// Dynamically import ForceGraph2D to avoid SSR issues
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  ),
})

interface GraphNode {
  id: string
  title: string
  keywords: string[]
  size: number
  color?: string
  x?: number
  y?: number
}

interface GraphLink {
  source: string | GraphNode
  target: string | GraphNode
  strength: number
  commonKeywords: string[]
}

interface GraphData {
  nodes: GraphNode[]
  links: GraphLink[]
  stats?: {
    totalNotes: number
    totalLinks: number
    avgConnections: number
  }
}

interface KnowledgeGraphProps {
  className?: string
  height?: number
}

export function KnowledgeGraph({ className, height = 500 }: KnowledgeGraphProps) {
  const router = useRouter()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const graphRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const [graphData, setGraphData] = useState<GraphData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null)
  const [dimensions, setDimensions] = useState({ width: 800, height })
  const [hasAnalyzed, setHasAnalyzed] = useState(false)

  // Fetch graph data
  const fetchGraphData = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/graph')
      if (!response.ok) {
        throw new Error('Failed to fetch graph data')
      }
      const data = await response.json()
      setGraphData(data)
    } catch (err) {
      console.error('[KnowledgeGraph] Error:', err)
      setError(err instanceof Error ? err.message : 'Failed to load graph')
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Analyze notes (extract keywords)
  const analyzeNotes = useCallback(async () => {
    setIsAnalyzing(true)

    try {
      const response = await fetch('/api/graph/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!response.ok) {
        throw new Error('Failed to analyze notes')
      }

      // Refresh graph data after analysis
      await fetchGraphData()
    } catch (err) {
      console.error('[KnowledgeGraph] Analyze error:', err)
      setError(err instanceof Error ? err.message : 'Failed to analyze notes')
    } finally {
      setIsAnalyzing(false)
    }
  }, [fetchGraphData])

  // Auto-analyze on first load if no links
  useEffect(() => {
    fetchGraphData()
  }, [fetchGraphData])

  // Auto-analyze ONCE if we have nodes but no keywords/links
  useEffect(() => {
    if (
      graphData &&
      graphData.nodes.length > 0 &&
      graphData.links.length === 0 &&
      !isAnalyzing &&
      !hasAnalyzed
    ) {
      setHasAnalyzed(true)
      analyzeNotes()
    }
  }, [graphData, isAnalyzing, analyzeNotes, hasAnalyzed])

  // Update dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const { width } = containerRef.current.getBoundingClientRect()
        setDimensions({ width, height })
      }
    }

    updateDimensions()
    window.addEventListener('resize', updateDimensions)
    return () => window.removeEventListener('resize', updateDimensions)
  }, [height])

  // Handle node click - navigate to note
  const handleNodeClick = useCallback((node: GraphNode) => {
    router.push(`/note/${node.id}`)
  }, [router])

  // Zoom controls
  const handleZoomIn = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fg = graphRef.current as any
    if (fg?.zoom) {
      const currentZoom = fg.zoom()
      fg.zoom(currentZoom * 1.5, 300)
    }
  }, [])

  const handleZoomOut = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fg = graphRef.current as any
    if (fg?.zoom) {
      const currentZoom = fg.zoom()
      fg.zoom(currentZoom / 1.5, 300)
    }
  }, [])

  const handleZoomFit = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fg = graphRef.current as any
    if (fg?.zoomToFit) {
      fg.zoomToFit(300, 50)
    }
  }, [])

  // Memoize graph config to prevent re-renders
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const graphConfig = useMemo((): Record<string, any> => ({
    nodeRelSize: 6,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    nodeCanvasObject: (node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const label = node.title || 'Untitled'
      const fontSize = Math.max(12 / globalScale, 3)
      const nodeSize = node.size || 5

      // Draw node circle
      ctx.beginPath()
      ctx.arc(node.x || 0, node.y || 0, nodeSize, 0, 2 * Math.PI)
      ctx.fillStyle = node.color || '#22c55e'
      ctx.fill()

      // Draw glow effect
      ctx.shadowColor = node.color || '#22c55e'
      ctx.shadowBlur = 15
      ctx.beginPath()
      ctx.arc(node.x || 0, node.y || 0, nodeSize * 0.8, 0, 2 * Math.PI)
      ctx.fillStyle = node.color || '#22c55e'
      ctx.fill()
      ctx.shadowBlur = 0

      // Draw label
      ctx.font = `${fontSize}px Sans-Serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'

      // Truncate label if too long
      const maxLength = 20
      const displayLabel = label.length > maxLength
        ? label.substring(0, maxLength) + '...'
        : label

      ctx.fillText(displayLabel, node.x || 0, (node.y || 0) + nodeSize + 2)
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    linkWidth: (link: any) => Math.max(1, (link.strength || 0.5) * 3),
    linkColor: () => 'rgba(34, 197, 94, 0.3)',
    linkDirectionalParticles: 2,
    linkDirectionalParticleWidth: 2,
    linkDirectionalParticleColor: () => '#22c55e',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onNodeHover: (node: any) => setHoveredNode(node),
    onNodeClick: handleNodeClick,
    cooldownTicks: 100,
    d3AlphaDecay: 0.02,
    d3VelocityDecay: 0.3,
  }), [handleNodeClick])

  // Empty state
  if (!isLoading && graphData && graphData.nodes.length === 0) {
    return (
      <EmptyState
        icon={<Info className="h-10 w-10 text-[var(--craft-text-muted)]" />}
        title="No notes yet"
        description="Create some notes to see your knowledge graph"
        className={cn('py-16', className)}
      />
    )
  }

  // Loading state
  if (isLoading) {
    return (
      <div className={cn('relative', className)} style={{ height }}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">Loading knowledge graph...</p>
          </div>
        </div>
        <Skeleton className="w-full h-full rounded-lg" />
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-16', className)}>
        <div className="text-center">
          <p className="text-sm text-destructive mb-4">{error}</p>
          <Button variant="outline" size="sm" onClick={fetchGraphData}>
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('relative', className)} ref={containerRef}>
      {/* Controls */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 bg-background/80 backdrop-blur-sm"
                onClick={handleZoomIn}
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Zoom In</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 bg-background/80 backdrop-blur-sm"
                onClick={handleZoomOut}
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Zoom Out</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 bg-background/80 backdrop-blur-sm"
                onClick={handleZoomFit}
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Fit to View</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 bg-background/80 backdrop-blur-sm"
                onClick={analyzeNotes}
                disabled={isAnalyzing}
              >
                <RefreshCw className={cn('h-4 w-4', isAnalyzing && 'animate-spin')} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Refresh Graph</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Stats */}
      {graphData?.stats && (
        <div className="absolute top-4 left-4 z-10 bg-background/80 backdrop-blur-sm rounded-lg px-3 py-2 text-xs">
          <div className="flex items-center gap-4">
            <span className="text-muted-foreground">
              <strong className="text-foreground">{graphData.stats.totalNotes}</strong> notes
            </span>
            <span className="text-muted-foreground">
              <strong className="text-foreground">{graphData.stats.totalLinks}</strong> connections
            </span>
          </div>
        </div>
      )}

      {/* Hovered node info */}
      {hoveredNode && (
        <div className="absolute bottom-4 left-4 z-10 bg-background/90 backdrop-blur-sm rounded-lg px-4 py-3 max-w-xs border border-border">
          <h4 className="font-medium text-sm truncate">{hoveredNode.title || 'Untitled'}</h4>
          {hoveredNode.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {hoveredNode.keywords.slice(0, 5).map((kw) => (
                <span
                  key={kw}
                  className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-2">Click to open</p>
        </div>
      )}

      {/* Analyzing indicator */}
      {isAnalyzing && (
        <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center z-20">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Analyzing notes...</p>
          </div>
        </div>
      )}

      {/* Graph */}
      <div
        className="rounded-lg border border-border overflow-hidden bg-background/50"
        style={{ height }}
      >
        {graphData && (
          <ForceGraph2D
            ref={graphRef}
            graphData={graphData}
            width={dimensions.width}
            height={dimensions.height}
            backgroundColor="transparent"
            {...graphConfig}
          />
        )}
      </div>
    </div>
  )
}

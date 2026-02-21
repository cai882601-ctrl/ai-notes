'use client'

import { Editor } from '@tiptap/react'
import { GripVertical, Plus, Copy, Trash2 } from 'lucide-react'
import { useEffect, useState, useRef, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { NodeSelection } from '@tiptap/pm/state'

interface DragHandleProps {
  editor: Editor
  containerRef?: React.RefObject<HTMLDivElement | null>
}

interface BlockInfo {
  node: HTMLElement
  pos: number
  nodeSize: number
}

export const DragHandle = ({ editor, containerRef }: DragHandleProps) => {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)
  const [showMenu, setShowMenu] = useState(false)
  const [activeBlock, setActiveBlock] = useState<BlockInfo | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dropIndicator, setDropIndicator] = useState<{ top: number; left: number; width: number } | null>(null)
  const handleRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const dragSourceRef = useRef<BlockInfo | null>(null)
  const lastPositionRef = useRef<{ top: number; left: number } | null>(null)

  const getContainerRect = useCallback(() => {
    const rect = containerRef?.current?.getBoundingClientRect()
    if (rect) return rect
    return editor.view.dom.getBoundingClientRect()
  }, [containerRef, editor])

  const setPositionForBlock = useCallback((blockInfo: BlockInfo) => {
    const editorRect = editor.view.dom.getBoundingClientRect()
    const containerRect = getContainerRect()
    const blockRect = blockInfo.node.getBoundingClientRect()

    const nextPos = {
      top: blockRect.top - containerRect.top,
      left: editorRect.left - containerRect.left - 32,
    }

    const last = lastPositionRef.current
    if (!last || Math.abs(last.top - nextPos.top) > 0.5 || Math.abs(last.left - nextPos.left) > 0.5) {
      lastPositionRef.current = nextPos
      setPosition(nextPos)
    }
    setActiveBlock(blockInfo)
  }, [editor, getContainerRect])

  // Find the top-level block node at a given position
  const findBlockAtPos = useCallback((clientY: number): BlockInfo | null => {
    if (!editor) return null

    const editorDom = editor.view.dom
    const editorRect = editorDom.getBoundingClientRect()

    // Get position in the editor
    const posInfo = editor.view.posAtCoords({
      left: editorRect.left + 50,
      top: clientY
    })

    if (!posInfo) return null

    try {
      // Resolve the position to get the node
      const resolvedPos = editor.state.doc.resolve(posInfo.pos)

      // Find the top-level node (depth 1)
      let depth = resolvedPos.depth
      while (depth > 1) {
        depth--
      }

      if (depth < 1) return null

      const nodePos = resolvedPos.before(depth)
      const node = editor.state.doc.nodeAt(nodePos)

      if (!node) return null

      // Get the DOM element for this node
      const domNode = editor.view.nodeDOM(nodePos) as HTMLElement

      if (!domNode) return null

      return {
        node: domNode,
        pos: nodePos,
        nodeSize: node.nodeSize
      }
    } catch {
      return null
    }
  }, [editor])

  // Find the top-level block node at current selection
  const findBlockAtSelection = useCallback((): BlockInfo | null => {
    if (!editor) return null
    try {
      const { from } = editor.state.selection
      const resolvedPos = editor.state.doc.resolve(from)

      let depth = resolvedPos.depth
      while (depth > 1) {
        depth--
      }
      if (depth < 1) return null

      const nodePos = resolvedPos.before(depth)
      const node = editor.state.doc.nodeAt(nodePos)
      if (!node) return null

      const domNode = editor.view.nodeDOM(nodePos) as HTMLElement
      if (!domNode) return null

      return {
        node: domNode,
        pos: nodePos,
        nodeSize: node.nodeSize,
      }
    } catch {
      return null
    }
  }, [editor])

  // Find drop position (between blocks)
  const findDropPosition = useCallback((clientY: number): { pos: number; indicatorTop: number } | null => {
    if (!editor) return null

    const editorDom = editor.view.dom
    const editorRect = editorDom.getBoundingClientRect()

    // Iterate through all top-level nodes to find the drop position
    let bestPos = 0
    let bestIndicatorTop = editorRect.top
    let minDistance = Infinity

    editor.state.doc.forEach((node, offset) => {
      const domNode = editor.view.nodeDOM(offset) as HTMLElement
      if (!domNode) return

      const rect = domNode.getBoundingClientRect()

      // Check distance to top of this node
      const topDistance = Math.abs(clientY - rect.top)
      if (topDistance < minDistance) {
        minDistance = topDistance
        bestPos = offset
        bestIndicatorTop = rect.top
      }

      // Check distance to bottom of this node (which is before the next node)
      const bottomDistance = Math.abs(clientY - rect.bottom)
      if (bottomDistance < minDistance) {
        minDistance = bottomDistance
        bestPos = offset + node.nodeSize
        bestIndicatorTop = rect.bottom
      }
    })

    return { pos: bestPos, indicatorTop: bestIndicatorTop }
  }, [editor])

  // Update handle position on mouse move
  useEffect(() => {
    if (!editor) return

    let rafId: number | null = null

    const updatePosition = (e: MouseEvent) => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
      if (isDragging) {
        // Update drop indicator while dragging
        const editorDom = editor.view.dom
        const editorRect = editorDom.getBoundingClientRect()

        const isInsideEditor =
          e.clientX >= editorRect.left - 100 &&
          e.clientX <= editorRect.right + 100 &&
          e.clientY >= editorRect.top &&
          e.clientY <= editorRect.bottom

        if (isInsideEditor) {
          const dropPos = findDropPosition(e.clientY)
          if (dropPos) {
            const containerRect = getContainerRect()
            setDropIndicator({
              top: dropPos.indicatorTop - containerRect.top,
              left: editorRect.left - containerRect.left,
              width: editorRect.width
            })
          }
        } else {
          setDropIndicator(null)
        }
        return
      }

      const editorDom = editor.view.dom
      const editorRect = editorDom.getBoundingClientRect()

      // Check if mouse is near the editor
      const isNearLeft = e.clientX >= editorRect.left - 60 && e.clientX <= editorRect.right
      const isInsideY = e.clientY >= editorRect.top && e.clientY <= editorRect.bottom

      if (!isNearLeft || !isInsideY) {
        if (!showMenu) {
          setPosition(null)
          setActiveBlock(null)
        }
        return
      }

      const blockInfo = findBlockAtPos(e.clientY)

      if (blockInfo) {
        setPositionForBlock(blockInfo)
      }
      rafId = null
      })
    }

    // Handle drop
    const handleGlobalDrop = (e: DragEvent) => {
      // Check if this is our custom block drag
      if (!e.dataTransfer?.types.includes('application/x-tiptap-block-drag')) {
        return
      }

      if (!isDragging || !dragSourceRef.current || !editor) return

      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
      setDropIndicator(null)

      const editorDom = editor.view.dom
      const editorRect = editorDom.getBoundingClientRect()

      // Check if drop is inside editor area
      const isInsideEditor =
        e.clientX >= editorRect.left - 100 &&
        e.clientX <= editorRect.right + 100 &&
        e.clientY >= editorRect.top &&
        e.clientY <= editorRect.bottom

      if (!isInsideEditor) {
        dragSourceRef.current = null
        return
      }

      const dropPos = findDropPosition(e.clientY)
      if (!dropPos) {
        dragSourceRef.current = null
        return
      }

      const source = dragSourceRef.current
      const sourceNode = editor.state.doc.nodeAt(source.pos)

      if (!sourceNode) {
        dragSourceRef.current = null
        return
      }

      // Calculate the actual drop position
      let targetPos = dropPos.pos

      // If dropping after the source, we need to adjust
      // because after deletion the positions shift
      const isMovingDown = targetPos > source.pos

      // Create a transaction
      const { tr } = editor.state

      // First, delete the source node
      tr.delete(source.pos, source.pos + source.nodeSize)

      // Adjust target position if we deleted before it
      if (isMovingDown) {
        targetPos -= source.nodeSize
      }

      // Insert the node at the new position
      tr.insert(targetPos, sourceNode)

      // Apply the transaction
      editor.view.dispatch(tr)

      // Focus the editor
      editor.commands.focus()

      dragSourceRef.current = null
    }

    const handleGlobalDragOver = (e: DragEvent) => {
      if (isDragging) {
        e.preventDefault()
        e.dataTransfer!.dropEffect = 'move'
      }
    }

    const handleGlobalDragEnd = () => {
      setIsDragging(false)
      setDropIndicator(null)
      dragSourceRef.current = null
    }

    // Close menu when clicking outside
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        handleRef.current &&
        !handleRef.current.contains(e.target as Node)
      ) {
        setShowMenu(false)
      }
    }

    window.addEventListener('mousemove', updatePosition)
    window.addEventListener('drop', handleGlobalDrop)
    window.addEventListener('dragover', handleGlobalDragOver)
    window.addEventListener('dragend', handleGlobalDragEnd)
    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
      window.removeEventListener('mousemove', updatePosition)
      window.removeEventListener('drop', handleGlobalDrop)
      window.removeEventListener('dragover', handleGlobalDragOver)
      window.removeEventListener('dragend', handleGlobalDragEnd)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [editor, isDragging, showMenu, findBlockAtPos, findDropPosition, getContainerRect, setPositionForBlock])

  // Follow the current selection while editing
  useEffect(() => {
    if (!editor) return

    const updateFromSelection = () => {
      if (!editor.isFocused) return
      const blockInfo = findBlockAtSelection()
      if (blockInfo) {
        setPositionForBlock(blockInfo)
      }
    }

    editor.on('selectionUpdate', updateFromSelection)
    editor.on('focus', updateFromSelection)

    return () => {
      editor.off('selectionUpdate', updateFromSelection)
      editor.off('focus', updateFromSelection)
    }
  }, [editor, findBlockAtSelection, setPositionForBlock])

  // Handle click to show menu
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setShowMenu(!showMenu)
  }, [showMenu])

  // Delete the current block
  const handleDelete = useCallback(() => {
    if (!activeBlock || !editor) return

    editor.chain()
      .focus()
      .deleteRange({ from: activeBlock.pos, to: activeBlock.pos + activeBlock.nodeSize })
      .run()

    setShowMenu(false)
    setPosition(null)
    setActiveBlock(null)
  }, [activeBlock, editor])

  // Duplicate the current block
  const handleDuplicate = useCallback(() => {
    if (!activeBlock || !editor) return

    const node = editor.state.doc.nodeAt(activeBlock.pos)
    if (!node) return

    const endPos = activeBlock.pos + activeBlock.nodeSize

    editor.chain()
      .focus()
      .insertContentAt(endPos, node.toJSON())
      .run()

    setShowMenu(false)
  }, [activeBlock, editor])

  // Add a new paragraph above
  const handleAddAbove = useCallback(() => {
    if (!activeBlock || !editor) return

    editor.chain()
      .focus()
      .insertContentAt(activeBlock.pos, { type: 'paragraph' })
      .setTextSelection(activeBlock.pos + 1)
      .run()

    setShowMenu(false)
  }, [activeBlock, editor])

  // Add a new paragraph below
  const handleAddBelow = useCallback(() => {
    if (!activeBlock || !editor) return

    const endPos = activeBlock.pos + activeBlock.nodeSize

    editor.chain()
      .focus()
      .insertContentAt(endPos, { type: 'paragraph' })
      .setTextSelection(endPos + 1)
      .run()

    setShowMenu(false)
  }, [activeBlock, editor])

  // Handle drag start
  const handleDragStart = useCallback((e: React.DragEvent) => {
    if (!activeBlock || !editor) return

    setIsDragging(true)
    setShowMenu(false)

    // Store the source block info
    dragSourceRef.current = activeBlock

    // Select the node visually
    const { state, view } = editor
    const nodeSelection = NodeSelection.create(state.doc, activeBlock.pos)
    view.dispatch(state.tr.setSelection(nodeSelection))

    // Set drag data with custom MIME type to prevent editor from treating it as text
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('application/x-tiptap-block-drag', JSON.stringify({
      pos: activeBlock.pos,
      nodeSize: activeBlock.nodeSize
    }))

    // Create a drag image
    if (activeBlock.node) {
      const clone = activeBlock.node.cloneNode(true) as HTMLElement
      clone.style.opacity = '0.7'
      clone.style.position = 'absolute'
      clone.style.top = '-1000px'
      clone.style.maxWidth = '400px'
      clone.style.backgroundColor = 'white'
      clone.style.padding = '8px'
      clone.style.borderRadius = '8px'
      clone.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)'
      document.body.appendChild(clone)
      e.dataTransfer.setDragImage(clone, 0, 0)
      setTimeout(() => document.body.removeChild(clone), 0)
    }
  }, [activeBlock, editor])

  // Handle drag end
  const handleDragEnd = useCallback(() => {
    setIsDragging(false)
    setDropIndicator(null)
    dragSourceRef.current = null
  }, [])

  if (!position && !dropIndicator) return null

  return (
    <>
      {/* Drop Indicator Line */}
      {dropIndicator && (
        <div
          className="absolute z-[100] pointer-events-none"
          style={{
            top: dropIndicator.top - 1,
            left: dropIndicator.left,
            width: dropIndicator.width,
            height: 2,
            backgroundColor: 'var(--craft-accent)',
            borderRadius: 1,
            boxShadow: '0 0 8px rgba(0, 136, 255, 0.45)'
          }}
        />
      )}

      {/* Drag Handle */}
      {position && (
        <div
          ref={handleRef}
          className={cn(
            'absolute z-50 flex items-center justify-center',
            'w-6 h-6 rounded-md',
            'cursor-grab active:cursor-grabbing',
            'text-craft-muted hover:text-craft-secondary',
            'hover:bg-craft-hover',
            'transition-all duration-150',
            'opacity-0 hover:opacity-100',
            position && 'opacity-60',
            isDragging && 'opacity-100 cursor-grabbing'
          )}
          style={{
            top: position.top,
            left: position.left,
          }}
          draggable
          onClick={handleClick}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <GripVertical size={14} strokeWidth={2.5} />
        </div>
      )}

      {/* Block Menu */}
      {showMenu && position && (
        <div
          ref={menuRef}
          className={cn(
            'absolute z-[60]',
            'min-w-[160px] p-1',
            'bg-[color:var(--craft-bg-card)] rounded-lg',
            'border border-[var(--craft-border)]',
            'shadow-lg shadow-black/10',
            'animate-in fade-in zoom-in-95 duration-150'
          )}
          style={{
            top: position.top,
            left: position.left - 170,
          }}
        >
          <button
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-craft-primary hover:bg-craft-hover rounded-md transition-colors"
            onClick={handleAddAbove}
          >
            <Plus size={14} />
            <span>Add above</span>
          </button>
          <button
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-craft-primary hover:bg-craft-hover rounded-md transition-colors"
            onClick={handleAddBelow}
          >
            <Plus size={14} />
            <span>Add below</span>
          </button>
          <div className="h-px bg-[var(--craft-border)] my-1" />
          <button
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-craft-primary hover:bg-craft-hover rounded-md transition-colors"
            onClick={handleDuplicate}
          >
            <Copy size={14} />
            <span>Duplicate</span>
          </button>
          <button
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
            onClick={handleDelete}
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        </div>
      )}
    </>
  )
}

'use client'

import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'

// Node configuration
const NODE_COUNT = 40
const NODE_SIZE = 0.08
const CONNECTION_DISTANCE = 2.5
const BOUNDS = { x: 8, y: 5, z: 3 }
const VELOCITY_RANGE = 0.003

// Colors
const PRIMARY_COLOR = new THREE.Color('#22C55E')
const SECONDARY_COLOR = new THREE.Color('#06B6D4')

interface NodeData {
  position: THREE.Vector3
  velocity: THREE.Vector3
}

// Generate initial node data (pure function, no refs)
function generateNodes(): NodeData[] {
  const nodes: NodeData[] = []
  for (let i = 0; i < NODE_COUNT; i++) {
    nodes.push({
      position: new THREE.Vector3(
        (Math.random() - 0.5) * BOUNDS.x * 2,
        (Math.random() - 0.5) * BOUNDS.y * 2,
        (Math.random() - 0.5) * BOUNDS.z * 2
      ),
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * VELOCITY_RANGE,
        (Math.random() - 0.5) * VELOCITY_RANGE,
        (Math.random() - 0.5) * VELOCITY_RANGE
      ),
    })
  }
  return nodes
}

// Neural network nodes and connections
function NeuralNetwork() {
  // Initialize nodes data once using useMemo
  const initialNodes = useMemo(() => generateNodes(), [])
  const nodesDataRef = useRef<NodeData[]>(initialNodes)

  const pointsRef = useRef<THREE.Points>(null)
  const linesRef = useRef<THREE.LineSegments>(null)
  const frameCount = useRef(0)

  // Node geometry - use initialNodes directly (not ref.current)
  const nodeGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(NODE_COUNT * 3)
    initialNodes.forEach((node, i) => {
      positions[i * 3] = node.position.x
      positions[i * 3 + 1] = node.position.y
      positions[i * 3 + 2] = node.position.z
    })
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geometry
  }, [initialNodes])

  // Node material (glowing points)
  const nodeMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: PRIMARY_COLOR,
        size: NODE_SIZE,
        transparent: true,
        opacity: 0.9,
        sizeAttenuation: true,
        blending: THREE.AdditiveBlending,
      }),
    []
  )

  // Line geometry for connections
  const lineGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    // Max possible connections
    const maxConnections = (NODE_COUNT * (NODE_COUNT - 1)) / 2
    const positions = new Float32Array(maxConnections * 6)
    const colors = new Float32Array(maxConnections * 6)
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geometry.setDrawRange(0, 0)
    return geometry
  }, [])

  // Line material
  const lineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
      }),
    []
  )

  // Dispose geometries and materials on unmount
  useEffect(() => {
    return () => {
      nodeGeometry.dispose()
      nodeMaterial.dispose()
      lineGeometry.dispose()
      lineMaterial.dispose()
    }
  }, [nodeGeometry, nodeMaterial, lineGeometry, lineMaterial])

  // Animation loop
  useFrame(() => {
    frameCount.current++
    // Limit to ~30fps by updating every 2 frames at 60fps
    if (frameCount.current % 2 !== 0) return

    const nodes = nodesDataRef.current
    const positions = pointsRef.current?.geometry.attributes.position
    const linePositions = linesRef.current?.geometry.attributes.position
    const lineColors = linesRef.current?.geometry.attributes.color

    if (!positions || !linePositions || !lineColors) return

    // Update node positions
    nodes.forEach((node, i) => {
      // Apply velocity
      node.position.add(node.velocity)

      // Bounce off bounds
      if (Math.abs(node.position.x) > BOUNDS.x) {
        node.velocity.x *= -1
        node.position.x = Math.sign(node.position.x) * BOUNDS.x
      }
      if (Math.abs(node.position.y) > BOUNDS.y) {
        node.velocity.y *= -1
        node.position.y = Math.sign(node.position.y) * BOUNDS.y
      }
      if (Math.abs(node.position.z) > BOUNDS.z) {
        node.velocity.z *= -1
        node.position.z = Math.sign(node.position.z) * BOUNDS.z
      }

      // Update buffer
      const posArray = positions.array as Float32Array
      posArray[i * 3] = node.position.x
      posArray[i * 3 + 1] = node.position.y
      posArray[i * 3 + 2] = node.position.z
    })
    positions.needsUpdate = true

    // Update connections
    let lineIndex = 0
    const linePosArray = linePositions.array as Float32Array
    const lineColArray = lineColors.array as Float32Array

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = nodes[i].position.distanceTo(nodes[j].position)
        if (dist < CONNECTION_DISTANCE) {
          const alpha = 1 - dist / CONNECTION_DISTANCE

          // Start point (green)
          linePosArray[lineIndex * 6] = nodes[i].position.x
          linePosArray[lineIndex * 6 + 1] = nodes[i].position.y
          linePosArray[lineIndex * 6 + 2] = nodes[i].position.z
          lineColArray[lineIndex * 6] = PRIMARY_COLOR.r * alpha
          lineColArray[lineIndex * 6 + 1] = PRIMARY_COLOR.g * alpha
          lineColArray[lineIndex * 6 + 2] = PRIMARY_COLOR.b * alpha

          // End point (cyan)
          linePosArray[lineIndex * 6 + 3] = nodes[j].position.x
          linePosArray[lineIndex * 6 + 4] = nodes[j].position.y
          linePosArray[lineIndex * 6 + 5] = nodes[j].position.z
          lineColArray[lineIndex * 6 + 3] = SECONDARY_COLOR.r * alpha
          lineColArray[lineIndex * 6 + 4] = SECONDARY_COLOR.g * alpha
          lineColArray[lineIndex * 6 + 5] = SECONDARY_COLOR.b * alpha

          lineIndex++
        }
      }
    }

    linePositions.needsUpdate = true
    lineColors.needsUpdate = true
    linesRef.current?.geometry.setDrawRange(0, lineIndex * 2)
  })

  return (
    <>
      <points ref={pointsRef} geometry={nodeGeometry} material={nodeMaterial} />
      <lineSegments ref={linesRef} geometry={lineGeometry} material={lineMaterial} />
    </>
  )
}

interface NeuralNetworkBgProps {
  className?: string
  intensity?: number
}

export function NeuralNetworkBg({ className = '', intensity = 1 }: NeuralNetworkBgProps) {
  return (
    <div
      className={`absolute inset-0 ${className}`}
      style={{ background: 'linear-gradient(to bottom, #0A0A0A, #0F0F0F)' }}
    >
      <Canvas
        camera={{ position: [0, 0, 6], fov: 60 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        dpr={[1, 1.5]} // Limit pixel ratio for performance
      >
        <NeuralNetwork />
        <EffectComposer>
          <Bloom
            intensity={0.8 * intensity}
            luminanceThreshold={0.1}
            luminanceSmoothing={0.9}
            mipmapBlur
          />
        </EffectComposer>
      </Canvas>
    </div>
  )
}

export default NeuralNetworkBg

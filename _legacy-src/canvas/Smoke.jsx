import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../store/store'

const MAX_POINTS = 400
const RISE_SPEED = 0.35
const FADE_HEIGHT = 2

export default function Smoke() {
  const { rocketProgress } = useStore()
  const pointsRef = useRef()
  const positions = useMemo(() => {
    const pos = new Float32Array(MAX_POINTS * 3)
    for (let i = 0; i < MAX_POINTS * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 0.8
      pos[i + 1] = -2.5 + (Math.random() - 0.5) * 0.4
      pos[i + 2] = (Math.random() - 0.5) * 0.8
    }
    return pos
  }, [])

  useFrame((_, delta) => {
    if (!pointsRef.current?.geometry) return
    const pos = pointsRef.current.geometry.attributes.position.array
    const density = rocketProgress < 0.15 ? 0.7 : 0.4 + Math.min(0.6, rocketProgress * 0.8)

    for (let i = 1; i < MAX_POINTS * 3; i += 3) {
      pos[i] += RISE_SPEED * delta * density
      if (pos[i] > 3) {
        pos[i] = -2.5 - Math.random() * 0.5
        pos[i - 1] = (Math.random() - 0.5) * 0.8
        pos[i + 1] = (Math.random() - 0.5) * 0.8
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true
    pointsRef.current.material.opacity = 0.25 + density * 0.45
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={MAX_POINTS} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.07} color="#555" transparent opacity={0.5} sizeAttenuation depthWrite={false} />
    </points>
  )
}

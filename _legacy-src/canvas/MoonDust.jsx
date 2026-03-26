import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const MOON_Y = 10
const DUST_COUNT = 80
const LANDING_START = 0.84

export default function MoonDust({ progress }) {
  const positions = useMemo(() => {
    const pos = new Float32Array(DUST_COUNT * 3)
    for (let i = 0; i < DUST_COUNT * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 4
      pos[i + 1] = MOON_Y - 0.5 + Math.random() * 1.5
      pos[i + 2] = (Math.random() - 0.5) * 3
    }
    return pos
  }, [])
  const ref = useRef()
  const velocities = useRef(
    Array.from({ length: DUST_COUNT }, () => ({
      x: (Math.random() - 0.5) * 0.02,
      y: Math.random() * 0.04,
      z: (Math.random() - 0.5) * 0.02,
    }))
  ).current

  const active = progress >= LANDING_START
  const strength = active ? Math.min(1, (progress - LANDING_START) / 0.08) : 0

  useFrame((_, delta) => {
    if (!ref.current || !active) return
    const attr = ref.current.geometry.attributes.position
    for (let i = 0; i < DUST_COUNT * 3; i += 3) {
      const j = i / 3
      attr.array[i] += velocities[j].x * strength * delta * 60
      attr.array[i + 1] += velocities[j].y * strength * delta * 60
      attr.array[i + 2] += velocities[j].z * strength * delta * 60
      if (attr.array[i + 1] > MOON_Y + 2) attr.array[i + 1] = MOON_Y - 0.5
    }
    ref.current.geometry.attributes.position.needsUpdate = true
    ref.current.material.opacity = strength * 0.6
  })

  if (!active) return null

  return (
    <points ref={ref} position={[0, 0, -3]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={DUST_COUNT} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color="#aaa" transparent opacity={0} sizeAttenuation depthWrite={false} />
    </points>
  )
}

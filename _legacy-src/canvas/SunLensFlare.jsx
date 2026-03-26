import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const SUN_PASS_START = 0.58
const SUN_PASS_END = 0.72

export default function SunLensFlare({ progress }) {
  const groupRef = useRef()
  const intensity = progress >= SUN_PASS_START && progress <= SUN_PASS_END
    ? Math.min(1, (progress - SUN_PASS_START) / 0.05) * (1 - Math.max(0, (progress - SUN_PASS_END + 0.05) / 0.05))
    : 0

  useFrame((state) => {
    if (!groupRef.current) return
    groupRef.current.children.forEach((m) => {
      if (m.material) m.material.opacity = intensity * 0.4
    })
  })

  if (intensity <= 0) return null

  return (
    <group ref={groupRef} position={[-3, 7, -5]}>
      <mesh>
        <circleGeometry args={[0.8, 32]} />
        <meshBasicMaterial color="#ffcc66" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[0.3, 0.2, 0]}>
        <circleGeometry args={[0.4, 32]} />
        <meshBasicMaterial color="#ffaa22" transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[-0.2, -0.15, 0]}>
        <circleGeometry args={[0.25, 32]} />
        <meshBasicMaterial color="#ff8822" transparent opacity={0.25} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  )
}

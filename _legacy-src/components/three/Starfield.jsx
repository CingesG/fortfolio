import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const count = 1200
const positions = new Float32Array(count * 3)
for (let i = 0; i < count * 3; i += 3) {
  positions[i] = (Math.random() - 0.5) * 80
  positions[i + 1] = (Math.random() - 0.5) * 80
  positions[i + 2] = (Math.random() - 0.5) * 80
}

export default function Starfield() {
  const ref = useRef()
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.02
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        color="#ffffff"
        transparent
        opacity={0.8}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

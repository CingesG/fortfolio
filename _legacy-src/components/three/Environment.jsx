import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Simple ground plane for launchpad; sky gradient is done in CSS/canvas or add hemisphere light
export default function Environment({ progress }) {
  const groundRef = useRef()
  useFrame(() => {
    if (groundRef.current) {
      groundRef.current.visible = progress < 0.12
    }
  })

  return (
    <group>
      <mesh ref={groundRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.02, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#1a1a22" metalness={0.1} roughness={0.9} />
      </mesh>
      {/* Optional: Earth sphere in projects section — can replace with GLB from 3d-models-sources.json */}
      <mesh visible={progress > 0.35 && progress < 0.55} position={[5, 2, -4]} scale={1.5}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="#1e3a5f" emissive="#0d2137" />
      </mesh>
      {/* Moon for contact section */}
      <mesh visible={progress > 0.82} position={[0, 8, -3]} scale={2}>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshStandardMaterial color="#888" emissive="#333" />
      </mesh>
    </group>
  )
}

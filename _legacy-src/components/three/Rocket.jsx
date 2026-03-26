import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Procedural rocket (replace with useGLTF when you add a GLB — see public/3d-models-sources.json)
function RocketMesh() {
  const group = useMemo(() => {
    const g = new THREE.Group()
    const cone = new THREE.ConeGeometry(0.25, 0.5, 8)
    const cyl = new THREE.CylinderGeometry(0.2, 0.25, 0.8, 8)
    const cyl2 = new THREE.CylinderGeometry(0.15, 0.2, 0.4, 8)
    const m1 = new THREE.Mesh(cone, new THREE.MeshStandardMaterial({ color: '#c0c0c0', metalness: 0.8, roughness: 0.3 }))
    m1.rotation.x = Math.PI
    m1.position.y = 0.65
    const m2 = new THREE.Mesh(cyl, new THREE.MeshStandardMaterial({ color: '#e0e0e0', metalness: 0.7, roughness: 0.4 }))
    m2.position.y = 0.2
    const m3 = new THREE.Mesh(cyl2, new THREE.MeshStandardMaterial({ color: '#888', metalness: 0.8, roughness: 0.3 }))
    m3.position.y = -0.5
    g.add(m1, m2, m3)
    return g
  }, [])
  return <primitive object={group} />
}

export default function Rocket({ progress }) {
  const ref = useRef()

  useFrame(() => {
    if (!ref.current) return
    const y = -2 + progress * 14
    const x = Math.sin(progress * Math.PI * 2) * 0.5
    ref.current.position.y = y
    ref.current.position.x = x
    ref.current.rotation.x = progress * 0.3
    ref.current.rotation.z = Math.sin(progress * 4) * 0.1
  })

  return (
    <group ref={ref} position={[0, -2, 0]} scale={1.2}>
      <RocketMesh />
    </group>
  )
}

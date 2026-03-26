import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../store/store'

const STAR_COUNT = typeof window !== 'undefined' && window.innerWidth < 768 ? 500 : 1500

function Stars() {
  const { rocketProgress } = useStore()
  const positions = useMemo(() => {
    const pos = new Float32Array(STAR_COUNT * 3)
    for (let i = 0; i < STAR_COUNT * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 200
      pos[i + 1] = (Math.random() - 0.5) * 200
      pos[i + 2] = (Math.random() - 0.5) * 200
    }
    return pos
  }, [])
  const ref = useRef()
  const starOpacity = 0.3 + Math.min(0.7, rocketProgress * 1.2)
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.008
      ref.current.material.opacity = starOpacity
    }
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={STAR_COUNT} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.15} color="#fff" transparent opacity={starOpacity} sizeAttenuation depthWrite={false} />
    </points>
  )
}

function Mountains() {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const v = []
    for (let i = 0; i < 25; i++) {
      const x = (Math.random() - 0.5) * 40
      const z = (Math.random() - 0.5) * 40
      const h = 1 + Math.random() * 4
      v.push(x, -2, z, x + 2, -2 + h, z, x - 1, -2, z + 2)
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <mesh geometry={geo} position={[0, 0, -5]}>
      <meshStandardMaterial color="#1a1a22" />
    </mesh>
  )
}

function EarthSphere() {
  const { rocketProgress } = useStore()
  const visible = rocketProgress > 0.25 && rocketProgress < 0.85
  const opacity = rocketProgress > 0.28 ? Math.min(1, (rocketProgress - 0.28) / 0.15) : 0
  const seg = typeof window !== 'undefined' && window.innerWidth < 768 ? 16 : 32
  return (
    <mesh visible={visible} position={[15, 40, -10]} scale={3}>
      <sphereGeometry args={[1, seg, seg]} />
      <meshStandardMaterial color="#1e3a5f" emissive="#0d2137" transparent opacity={0.3 + 0.7 * opacity} />
    </mesh>
  )
}

function SunSphere() {
  const { rocketProgress } = useStore()
  const visible = rocketProgress >= 0.55 && rocketProgress <= 0.78
  return (
    <mesh visible={visible} position={[-8, 80, -8]} scale={2.5}>
      <sphereGeometry args={[0.6, 24, 24]} />
      <meshBasicMaterial color="#ffcc44" transparent opacity={0.95} />
    </mesh>
  )
}

function MoonSphere() {
  const { rocketProgress } = useStore()
  const visible = rocketProgress > 0.75
  const seg = typeof window !== 'undefined' && window.innerWidth < 768 ? 16 : 32
  return (
    <mesh visible={visible} position={[0, 105, -6]} scale={2}>
      <sphereGeometry args={[0.8, seg, seg]} />
      <meshStandardMaterial color="#666" emissive="#222" />
    </mesh>
  )
}

export default function Environment() {
  const { rocketProgress } = useStore()
  const fogNear = 5 + rocketProgress * 30
  const fogFar = 60 + rocketProgress * 80
  return (
    <>
      <fog attach="fog" args={['#0a0a12', fogNear, fogFar]} />
      <Stars />
      <Mountains />
      <EarthSphere />
      <SunSphere />
      <MoonSphere />
    </>
  )
}

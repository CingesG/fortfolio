import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useStore } from '../store/scrollStore'
import Starfield from './three/Starfield'
import Rocket from './three/Rocket'
import Environment from './three/Environment'
import Fog from './three/Fog'
export default function Scene({ setProgress, onSceneReady }) {
  const groupRef = useRef()
  const { progress } = useStore()
  const ready = useRef(false)

  useFrame((_, delta) => {
    if (!ready.current && groupRef.current) {
      ready.current = true
      setProgress?.(90)
      onSceneReady?.()
    }
  })

  return (
    <>
      <color attach="background" args={['#0a0a0f']} />
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-5, 5, 5]} intensity={0.5} color="#4080ff" />
      <Starfield />
      <Fog progress={progress} />
      <group ref={groupRef}>
        <Rocket progress={progress} />
        <Environment progress={progress} />
      </group>
      {/* Optional: add @react-three/postprocessing and uncomment for bloom
      <EffectComposer>
        <Bloom luminanceThreshold={0.6} luminanceSmoothing={0.9} intensity={0.4} />
      </EffectComposer> */}
    </>
  )
}

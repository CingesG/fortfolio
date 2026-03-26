import { Environment } from '@react-three/drei'

export default function Lights() {
  return (
    <>
      <fog attach="fog" args={['#0a0a12', 8, 45]} />
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[10, 15, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />
      <directionalLight position={[-5, 5, -8]} intensity={0.4} color="#4080ff" />
      {/* Rim light behind rocket */}
      <pointLight position={[0, 0, -5]} intensity={0.8} color="#80b0ff" distance={20} />
      <Environment preset="night" background={false} />
    </>
  )
}

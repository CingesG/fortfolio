import { useState, useEffect, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import LoadingScreen from './components/LoadingScreen'
import Experience from './canvas/Experience'
import ScrollOverlay from './components/ScrollOverlay'
import AudioToggle from './components/AudioToggle'
import FallbackMessage from './components/FallbackMessage'

function App() {
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [hasWebGL, setHasWebGL] = useState(true)

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
      if (!gl) setHasWebGL(false)
    } catch (_) {
      setHasWebGL(false)
    }
  }, [])

  const handleLoaded = () => {
    setProgress(100)
    const t = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(t)
  }

  if (!hasWebGL) {
    return <FallbackMessage />
  }

  return (
    <>
      {loading && (
        <LoadingScreen progress={progress} onComplete={handleLoaded} setProgress={setProgress} />
      )}
      <div className={!hasWebGL ? 'no-webgl' : ''}>
        <div className="canvas-container">
          <Suspense fallback={null}>
            <Canvas
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
              camera={{ position: [0, 0, 8], fov: 50 }}
              dpr={typeof window !== 'undefined' && window.innerWidth < 768 ? [1, 1.5] : [1, 2]}
              onCreated={({ gl }) => {
                gl.setClearColor('#050508', 1)
              }}
            >
              <Experience onSceneReady={handleLoaded} />
            </Canvas>
          </Suspense>
        </div>
        {!loading && (
          <>
            <ScrollOverlay />
            <AudioToggle />
          </>
        )}
        <div className="fallback-bg" aria-hidden="true" />
      </div>
    </>
  )
}

export default App

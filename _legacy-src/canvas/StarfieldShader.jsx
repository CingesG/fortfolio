import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  float star(vec2 uv, float scale, float brightness) {
    vec2 gv = fract(uv * scale) - 0.5;
    float d = length(gv);
    float star = smoothstep(0.02, 0.0, d);
    star *= random(floor(uv * scale));
    star *= brightness;
    star *= 0.7 + 0.3 * sin(uTime * 2.0 + random(floor(uv * scale)) * 6.28);
    return star;
  }

  void main() {
    vec3 col = vec3(0.02, 0.02, 0.06);
    float s = 0.0;
    s += star(vUv, 80.0, 0.9);
    s += star(vUv, 180.0, 0.5);
    s += star(vUv, 350.0, 0.3);
    col += vec3(0.9, 0.95, 1.0) * s;
    gl_FragColor = vec4(col, 1.0);
  }
`

export default function StarfieldShader() {
  const meshRef = useRef()
  const materialRef = useRef()
  const startTime = useRef(Date.now() * 0.001)

  useFrame(() => {
    if (materialRef.current?.uniforms?.uTime) {
      materialRef.current.uniforms.uTime.value = (Date.now() * 0.001) - startTime.current
    }
  })

  return (
    <mesh ref={meshRef} position={[0, 0, -50]} scale={[100, 100, 1]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        depthWrite={false}
        uniforms={{
          uTime: { value: 0 },
        }}
      />
    </mesh>
  )
}

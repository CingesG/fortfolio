import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = vUv - 0.5;
    float n = noise(uv * 8.0 + uTime * 2.0) * 0.5 + noise(uv * 4.0 - uTime) * 0.5;
    float mask = smoothstep(0.2, 0.5, length(uv)) * (1.0 - smoothstep(0.5, 0.8, length(uv)));
    float alpha = n * mask * 0.12 * uOpacity;
    gl_FragColor = vec4(0.95, 0.75, 0.45, alpha);
  }
`

const SUN_PASS_START = 0.58
const SUN_PASS_END = 0.74

export default function HeatDistortion({ progress }) {
  const ref = useRef()
  const timeRef = useRef(0)

  const visible = progress >= SUN_PASS_START && progress <= SUN_PASS_END
  const t = visible ? (progress - SUN_PASS_START) / (SUN_PASS_END - SUN_PASS_START) : 0
  const intensity = t * (1 - t) * 4

  useFrame((state) => {
    if (!ref.current?.material?.uniforms) return
    timeRef.current = state.clock.elapsedTime
    ref.current.material.uniforms.uTime.value = timeRef.current
    ref.current.material.uniforms.uOpacity.value = intensity
  })

  if (!visible || intensity < 0.01) return null

  return (
    <mesh ref={ref} position={[0, 0, -20]} scale={[40, 40, 1]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={2}
        uniforms={{ uTime: { value: 0 }, uOpacity: { value: 0 } }}
      />
    </mesh>
  )
}

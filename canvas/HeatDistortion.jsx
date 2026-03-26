"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "@/store/store";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = ` 
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float d = sin(uTime + vUv.y * 20.0) * 0.02;
    vec2 uv = vUv + vec2(d, d * 0.5);
    float a = 0.15 * (0.5 + 0.5 * sin(uTime * 3.0 + vUv.x * 10.0));
    gl_FragColor = vec4(0.3, 0.5, 0.8, a);
  }
`;

export default function HeatDistortion() {
  const { rocketProgress } = useStore();
  const ref = useRef();
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    if (ref.current) ref.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  const visible = rocketProgress > 0.18;
  if (!visible) return null;

  return (
    <mesh position={[0, -0.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.8, 0.5]} />
      <shaderMaterial
        ref={ref}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/store';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5);
    float g = 1.0 - smoothstep(0.0, 0.5, d);
    vec3 orange = vec3(1.0, 0.4, 0.1);
    vec3 yellow = vec3(1.0, 0.9, 0.4);
    vec3 col = mix(orange, yellow, g);
    float a = g * 0.5;
    gl_FragColor = vec4(col, a);
  }
`;

export default function EngineGlow() {
  const { rocketProgress } = useStore();
  const groupRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      const pulse = 1 + Math.sin(t * 8) * 0.2;
      groupRef.current.scale.setScalar(pulse);
    }
  });

  const visible = rocketProgress > 0.18;
  if (!visible) return null;

  return (
    <group ref={groupRef} position={[0, -0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <planeGeometry args={[0.6, 0.4]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

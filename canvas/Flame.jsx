'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/store';

export default function Flame() {
  const { rocketProgress } = useStore();
  const outerRef = useRef();
  const coreRef = useRef();

  const flickerSeed = useRef(Math.random() * 1000);
  useFrame((state) => {
    const p = rocketProgress;
    const visible = p > 0.18;
    const t = state.clock.elapsedTime;
    if (outerRef.current) {
      outerRef.current.visible = visible;
      if (visible) {
        const fade = Math.min(1, (p - 0.18) / 0.12);
        outerRef.current.material.opacity = THREE.MathUtils.lerp(0, 0.95, fade);
        const pulse = 1 + Math.sin(t * 12) * 0.08;
        const flickerY = 1.0 + (Math.sin(t * 23 + flickerSeed.current) * 0.5 + 0.5) * 0.25;
        outerRef.current.scale.set(pulse, pulse * flickerY, pulse);
      }
    }
    if (coreRef.current) {
      coreRef.current.visible = visible;
      if (visible) {
        const fade = Math.min(1, (p - 0.18) / 0.12);
        coreRef.current.material.opacity = THREE.MathUtils.lerp(0, 0.92, fade);
        const pulse = 1 + Math.sin(t * 14 + 1) * 0.1;
        const flickerY = 1.0 + (Math.sin(t * 19 + flickerSeed.current * 0.7) * 0.5 + 0.5) * 0.22;
        coreRef.current.scale.set(pulse, pulse * flickerY, pulse);
      }
    }
  });

  const show = rocketProgress > 0.18;
  if (!show) return null;

  return (
    <group position={[0, -0.75, 0]}>
      <mesh ref={outerRef} visible={false}>
        <coneGeometry args={[0.24, 1.0, 14]} />
        <meshBasicMaterial
          color="#ff6600"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={coreRef} position={[0, -0.2, 0]} visible={false}>
        <coneGeometry args={[0.1, 0.55, 10]} />
        <meshBasicMaterial
          color="#aaccff"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

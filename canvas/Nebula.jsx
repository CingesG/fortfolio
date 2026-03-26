'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function Nebula() {
  const ref = useRef();
  const geo = useMemo(() => new THREE.SphereGeometry(80, 32, 32), []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.02;
      ref.current.rotation.x += delta * 0.01;
    }
  });

  return (
    <mesh ref={ref} position={[0, 50, -120]} geometry={geo}>
      <meshBasicMaterial
        color="#331133"
        transparent
        opacity={0.08}
        depthWrite={false}
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

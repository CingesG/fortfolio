'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/store';

const DURATION = 12;
const X_START = -12;
const X_END = 12;

export default function Satellite() {
  const { rocketProgress } = useStore();
  const groupRef = useRef();
  const startTimeRef = useRef(null);
  const boxGeo = useMemo(() => new THREE.BoxGeometry(0.15, 0.1, 0.08), []);
  const panelGeo = useMemo(() => new THREE.BoxGeometry(0.4, 0.02, 0.15), []);

  useFrame((state, delta) => {
    if (rocketProgress < 0.4) return;
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    if (startTimeRef.current === null) startTimeRef.current = t;
    const elapsed = t - startTimeRef.current;
    const cycle = elapsed % DURATION;
    const u = cycle / DURATION;
    const x = X_START + (X_END - X_START) * u;
    groupRef.current.position.set(x, 20 + Math.sin(u * Math.PI) * 5, -25);
    groupRef.current.rotation.y += delta * 0.5;
    groupRef.current.rotation.z = Math.sin(u * Math.PI * 2) * 0.1;
  });

  if (rocketProgress < 0.38) return null;

  return (
    <group ref={groupRef}>
      <mesh geometry={boxGeo}>
        <meshStandardMaterial color="#444" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0.25, 0, 0]} geometry={panelGeo}>
        <meshStandardMaterial color="#223344" metalness={0.3} roughness={0.6} />
      </mesh>
      <mesh position={[-0.25, 0, 0]} geometry={panelGeo}>
        <meshStandardMaterial color="#223344" metalness={0.3} roughness={0.6} />
      </mesh>
    </group>
  );
}

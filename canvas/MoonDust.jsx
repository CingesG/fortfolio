'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/store';
import { useSection } from '@/store/useScrollStore';

const COUNT = 180;
const BURST_SPEED = 0.4;
const LIFESPAN = 2.5;

export default function MoonDust() {
  const { rocketProgress } = useStore();
  const section = useSection();
  const ref = useRef();
  const spawned = useRef(false);
  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const vel = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.5;
      pos[i * 3 + 1] = -0.2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.5;
      vel[i * 3] = Math.sin(phi) * Math.cos(theta) * BURST_SPEED;
      vel[i * 3 + 1] = Math.cos(phi) * BURST_SPEED * 0.6;
      vel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * BURST_SPEED;
    }
    return { positions: pos, velocities: vel };
  }, []);

  useFrame((_, delta) => {
    if (section !== 'CONTACT' || rocketProgress < 0.84) return;
    if (!ref.current?.geometry) return;
    if (!spawned.current) spawned.current = true;
    const posArr = ref.current.geometry.attributes.position.array;
    const velAttr = ref.current.geometry.attributes.velocity;
    if (!velAttr) return;
    const velArr = velAttr.array;
    for (let i = 0; i < COUNT; i++) {
      posArr[i * 3] += velArr[i * 3] * delta;
      posArr[i * 3 + 1] += velArr[i * 3 + 1] * delta;
      posArr[i * 3 + 2] += velArr[i * 3 + 2] * delta;
      velArr[i * 3 + 1] -= 0.2 * delta;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    ref.current.material.opacity = Math.max(0, 0.6 - (ref.current.material._age || 0) / LIFESPAN);
    ref.current.material._age = (ref.current.material._age || 0) + delta;
  });

  const show = section === 'CONTACT' && rocketProgress >= 0.84;
  if (!show) return null;

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={COUNT} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-velocity" count={COUNT} array={velocities} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.08} color="#888" transparent opacity={0.6} sizeAttenuation depthWrite={false} />
    </points>
  );
}

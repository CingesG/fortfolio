'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/store';
import { useSection } from '@/store/useScrollStore';
import Flame from './Flame';
import Hero from './Hero';

function microNoise(t, seed = 0) {
  return Math.sin(t * 2.1 + seed) * Math.cos(t * 1.7 + seed * 0.5) + 0.4 * Math.sin(t * 3.3 + seed);
}

/** Clean built-in rocket model — always visible, no GLB required */
export default function SimpleRocket() {
  const { rocketProgress } = useStore();
  const section = useSection();
  const groupRef = useRef();
  const rearRef = useRef();
  const glowRef = useRef();
  const legsRef = useRef();
  const legsScaleRef = useRef(0);
  const bodyGeo = useMemo(() => new THREE.CylinderGeometry(0.18, 0.2, 0.75, 16), []);
  const coneGeo = useMemo(() => new THREE.ConeGeometry(0.2, 0.5, 16), []);
  const finGeo = useMemo(() => new THREE.BoxGeometry(0.08, 0.2, 0.02), []);
  const boxGeo = useMemo(() => new THREE.BoxGeometry(0.04, 0.18, 0.04), []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const p = rocketProgress;
    const t = state.clock.elapsedTime;
    const idle = p < 0.2;
    const contactIdle = section === 'CONTACT';
    const wobble = contactIdle ? 0.008 : p < 0.25 ? 0.012 : p < 0.45 ? 0.006 : 0;
    const vibe = idle || contactIdle;
    const micro = 0.003 * microNoise(t, 0) + 0.002 * microNoise(t * 1.3, 10);
    groupRef.current.position.x = Math.sin(t * 8) * (vibe ? 0.01 : wobble) + micro;
    groupRef.current.position.z = Math.sin(t * 6) * (vibe ? 0.008 : wobble * 0.8) + 0.0015 * microNoise(t, 5);
    groupRef.current.rotation.z = 0.002 * microNoise(t, 3);
    groupRef.current.position.y = 0.0012 * microNoise(t * 0.9, 7);

    if (rearRef.current) {
      if (p > 0.7) {
        rearRef.current.position.y -= delta * 3;
        rearRef.current.rotation.x += delta * 0.5;
        rearRef.current.rotation.z += delta * 0.25;
      }
    }

    if (legsRef.current && p > 0.82) {
      legsScaleRef.current = Math.min(1, legsScaleRef.current + delta * 2.5);
      legsRef.current.scale.setScalar(legsScaleRef.current);
    }

    if (glowRef.current) {
      const glowIntensity = (p < 0.2 || contactIdle) ? 0.4 + Math.sin(t * 3) * 0.1 : 0;
      glowRef.current.intensity = glowIntensity;
    }
  });

  const showLegs = rocketProgress > 0.82;

  return (
    <group ref={groupRef}>
      <pointLight ref={glowRef} color="#a0c8ff" position={[0, 0, 1.2]} distance={4} intensity={0} />
      {/* Nose cone — orange */}
      <mesh position={[0, 0.625, 0]} geometry={coneGeo} castShadow>
        <meshStandardMaterial color="#e85c2a" metalness={0.25} roughness={0.5} />
      </mesh>
      {/* Body — light gray */}
      <mesh position={[0, 0.125, 0]} geometry={bodyGeo} castShadow>
        <meshStandardMaterial color="#6a6a72" metalness={0.35} roughness={0.45} />
      </mesh>
      {/* Window stripe */}
      <mesh position={[0, 0.35, 0.11]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.12, 16, 1, true, 0, Math.PI * 0.4]} />
        <meshStandardMaterial color="#204060" metalness={0.1} roughness={0.2} transparent opacity={0.85} />
      </mesh>
      {/* Fins */}
      <group ref={rearRef} position={[0, -0.5, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            position={[0, -0.08, 0]}
            rotation={[0, (i * Math.PI * 2) / 3, 0]}
            geometry={finGeo}
            castShadow
          >
            <meshStandardMaterial color="#4a4a52" metalness={0.3} roughness={0.5} />
          </mesh>
        ))}
      </group>
      <Flame />
      <Hero />
      {showLegs && (
        <group ref={legsRef} position={[0, -0.35, 0]} scale={0}>
          {[[0.18, 0.08], [-0.18, 0.08], [0, -0.14]].map(([x, z], i) => (
            <mesh key={i} position={[x, 0, z]} geometry={boxGeo} castShadow>
              <meshStandardMaterial color="#333" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

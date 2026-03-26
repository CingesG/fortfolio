'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/store';

const SCALE = 0.18;
const BLINK_INTERVAL = 4;
const BLINK_DURATION = 0.12;

function lerp(a, b, t) {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

export default function Hero() {
  const { rocketProgress } = useStore();
  const heroRef = useRef();
  const rightArmRef = useRef();
  const eyesRef = useRef();
  const leanRef = useRef(0);
  const blinkRef = useRef(0);
  const nextBlinkRef = useRef(BLINK_INTERVAL * 0.7 + Math.random() * BLINK_INTERVAL * 0.6);

  const helmetGeo = useMemo(() => new THREE.SphereGeometry(0.1, 16, 12), []);
  const bodyGeo = useMemo(() => new THREE.CapsuleGeometry(0.07, 0.2, 4, 8), []);
  const armGeo = useMemo(() => new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (!heroRef.current) return;

    const bounce = Math.sin(t * 3) * 0.03;
    const wave = Math.sin(t * 5) * 0.4;
    heroRef.current.position.y = bounce;

    if (rightArmRef.current) rightArmRef.current.rotation.z = wave;

    const targetLean = rocketProgress > 0.1 ? -0.4 : 0;
    leanRef.current = lerp(leanRef.current, targetLean, 0.05);
    heroRef.current.rotation.x = leanRef.current;

    nextBlinkRef.current -= delta;
    if (nextBlinkRef.current <= 0) {
      blinkRef.current = BLINK_DURATION;
      nextBlinkRef.current = BLINK_INTERVAL * (0.8 + Math.random() * 0.4);
    }
    if (blinkRef.current > 0) {
      blinkRef.current -= delta;
      const half = BLINK_DURATION * 0.5;
      const eyeScaleY = blinkRef.current > half
        ? (blinkRef.current - half) / half
        : blinkRef.current / half;
      if (eyesRef.current) eyesRef.current.scale.y = Math.max(0, eyeScaleY);
    } else if (eyesRef.current) {
      eyesRef.current.scale.y = 1;
    }
  });

  return (
    <group ref={heroRef} position={[0.6, 0.4, 0]} scale={SCALE}>
      <pointLight color="#a0c0ff" intensity={1.5} distance={3} position={[0, 0.5, 0]} />
      <mesh geometry={helmetGeo} position={[0, 0.21, 0]}>
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh geometry={bodyGeo} position={[0, 0.05, 0]}>
        <meshStandardMaterial color="#4060a0" />
      </mesh>
      <group position={[0.08, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh ref={rightArmRef} geometry={armGeo} position={[0.06, 0, 0]}>
          <meshStandardMaterial color="#4060a0" />
        </mesh>
      </group>
      <group position={[-0.08, 0.08, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh geometry={armGeo} position={[-0.06, 0, 0]}>
          <meshStandardMaterial color="#4060a0" />
        </mesh>
      </group>
      <group ref={eyesRef} position={[0, 0.22, 0.092]}>
        <mesh position={[-0.035, 0, 0]}>
          <sphereGeometry args={[0.018, 8, 6]} />
          <meshBasicMaterial color="#111" />
        </mesh>
        <mesh position={[0.035, 0, 0]}>
          <sphereGeometry args={[0.018, 8, 6]} />
          <meshBasicMaterial color="#111" />
        </mesh>
      </group>
    </group>
  );
}

"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Animated floating rings — clean decorative model for the scene.
 * Optional: replace with a GLB from free3d.com in public/models/rings.glb
 */
const RING_COLOR = "#60a0e0";

export default function FloatingRings({ position = [-2.5, 14, -1], scale = 1 }) {
  const groupRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = position[1] + Math.cos(t * 0.35) * 0.3;
    if (ring1Ref.current) ring1Ref.current.rotation.x = t * 0.2;
    if (ring2Ref.current) ring2Ref.current.rotation.y = t * 0.25;
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh ref={ring1Ref} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.4, 0.04, 16, 48]} />
        <meshStandardMaterial
          color={RING_COLOR}
          metalness={0.5}
          roughness={0.4}
          emissive={RING_COLOR}
          emissiveIntensity={0.15}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[0, Math.PI / 2, 0]} position={[0, 0, 0]}>
        <torusGeometry args={[0.35, 0.03, 16, 48]} />
        <meshStandardMaterial
          color={RING_COLOR}
          metalness={0.5}
          roughness={0.4}
          emissive={RING_COLOR}
          emissiveIntensity={0.1}
          transparent
          opacity={0.9}
        />
      </mesh>
    </group>
  );
}

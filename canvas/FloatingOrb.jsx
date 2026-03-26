"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Animated floating orb — clean decorative model for the scene.
 * Optional: replace with a GLB from free3d.com in public/models/floating-orb.glb
 */
export default function FloatingOrb({ position = [3, 8, -2], scale = 1, color = "#4080cc" }) {
  const meshRef = useRef();
  const groupRef = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = t * 0.15;
    groupRef.current.position.y = position[1] + Math.sin(t * 0.5) * 0.4;
    if (meshRef.current?.material) {
      meshRef.current.material.emissiveIntensity = 0.2 + Math.sin(t * 1.2) * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh ref={meshRef} castShadow>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial
          color={color}
          metalness={0.2}
          roughness={0.4}
          emissive={color}
          emissiveIntensity={0.25}
        />
      </mesh>
    </group>
  );
}

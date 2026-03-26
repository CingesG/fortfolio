"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Clean 3D camera model for the contact section.
 * Replace with a GLB from free3d.com: put camera.glb in public/models/ and use useGLTF.
 */
export default function CameraModel({ scale = 1, position = [0, 0, 0] }) {
  const groupRef = useRef();
  const lensRef = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = Math.sin(t * 0.4) * 0.08;
    groupRef.current.position.y = position[1] + Math.sin(t * 0.6) * 0.03;
    if (lensRef.current?.material) {
      lensRef.current.material.emissiveIntensity = 0.15 + Math.sin(t * 2) * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Body */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 0.22, 0.5]} />
        <meshStandardMaterial
          color="#1a1a1f"
          metalness={0.6}
          roughness={0.35}
          envMapIntensity={0.5}
        />
      </mesh>
      {/* Lens housing */}
      <mesh position={[0, 0, 0.28]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 0.08, 24]} />
        <meshStandardMaterial
          color="#0d0d12"
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>
      {/* Lens glass */}
      <mesh ref={lensRef} position={[0, 0, 0.32]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.02, 32]} />
        <meshStandardMaterial
          color="#4060a0"
          metalness={0.1}
          roughness={0.1}
          emissive="#102040"
          emissiveIntensity={0.2}
          transparent
          opacity={0.9}
        />
      </mesh>
      {/* Top viewfinder */}
      <mesh position={[0, 0.14, 0.1]} castShadow>
        <boxGeometry args={[0.08, 0.04, 0.06]} />
        <meshStandardMaterial color="#252530" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Flash */}
      <mesh position={[0.12, 0.08, 0.2]} castShadow>
        <boxGeometry args={[0.03, 0.02, 0.02]} />
        <meshStandardMaterial color="#2a2a35" metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  );
}

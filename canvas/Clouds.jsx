"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "@/store/store";

const N = 12;
const vertexShader = `
  varying vec2 vUv;
  varying float vNoise;
  void main() {
    vUv = uv;
    vNoise = position.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vNoise;
  void main() {
    float n = sin(vUv.x * 8.0 + uTime * 0.5) * sin(vUv.y * 6.0 - uTime * 0.3) * 0.5 + 0.5;
    float a = uOpacity * (0.15 + n * 0.25) * (1.0 - length(vUv - 0.5) * 1.2);
    gl_FragColor = vec4(0.9, 0.92, 0.95, a);
  }
`;

export default function Clouds() {
  const { rocketProgress } = useStore();
  const groupRef = useRef();
  const meshesRef = useRef([]);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uOpacity: { value: 0 } }),
    [],
  );
  const geo = useMemo(() => new THREE.PlaneGeometry(25, 8, 8, 8), []);

  useFrame((state, delta) => {
    const p = rocketProgress;
    // Show clouds slightly earlier and make sure they fade out before the UI panels
    // become visible so they don't overlap the HTML UI (which uses <Html transform>).
    const active = p >= 0.2 && p <= 0.34;
    // simple fade-in / fade-out curve
    const fadeIn = Math.min(1, Math.max(0, (p - 0.2) / 0.06));
    const fadeOut = 1 - Math.min(1, Math.max(0, (p - 0.28) / 0.06));
    const opacity = active ? fadeIn * fadeOut : 0;

    if (groupRef.current) {
      // ensure clouds render behind transform-HTML by giving them a low renderOrder
      groupRef.current.renderOrder = -10;
      groupRef.current.visible = active && opacity > 0.01;
      const speed = 8 * delta;
      groupRef.current.children.forEach((mesh, i) => {
        mesh.position.y -= speed * (0.8 + (i % 3) * 0.2);
        if (mesh.position.y < -15) mesh.position.y += 30;
        // also mark each mesh behind (renderOrder) so they don't visually sit on top of HTML
        mesh.renderOrder = -10;
        if (mesh.material?.uniforms) {
          mesh.material.uniforms.uTime.value = state.clock.elapsedTime;
          mesh.material.uniforms.uOpacity.value = opacity * 0.9;
        }
      });
    }
  });

  const show = rocketProgress >= 0.24 && rocketProgress <= 0.46;
  if (!show) return null;

  return (
    <group ref={groupRef}>
      {Array.from({ length: N }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) meshesRef.current[i] = el;
          }}
          geometry={geo}
          position={[(i - N / 2) * 6, 5 + i * 2.5, -8 - (i % 4) * 3]}
          rotation={[-0.3, 0, (i % 2) * 0.1]}
        >
          <shaderMaterial
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
            uniforms={{ uTime: { value: 0 }, uOpacity: { value: 0.3 } }}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

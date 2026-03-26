'use client';

import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/store';
import Starfield from './Starfield';
import Nebula from './Nebula';

const fogState = { density: 0.05 };

export default function Environment() {
  const { rocketProgress, isMobile } = useStore();
  const { scene } = useThree();
  const earthRef = useRef();
  const sunRef = useRef();
  const moonRef = useRef();
  const atmoRef = useRef();
  const lightRef = useRef();

  const earthGeo = useMemo(() => new THREE.SphereGeometry(20, 48, 48), []);
  const moonGeo = useMemo(() => new THREE.SphereGeometry(4, 32, 32), []);
  const sunGeo = useMemo(() => new THREE.SphereGeometry(25, 32, 32), []);

  if (!scene.fog) scene.fog = new THREE.FogExp2('#050510', 0.05);

  useFrame((state, delta) => {
    const p = rocketProgress;
    const t = state.clock.elapsedTime;
    const targetFog = p < 0.2 ? 0.055 : p < 0.45 ? 0.04 : p < 0.7 ? 0.022 : 0.01;
    fogState.density += (targetFog - fogState.density) * 0.035;
    scene.fog.density = fogState.density;
    const camY = state.camera.position.y;
    scene.fog.color.setHSL(0.62, 0.3, Math.max(0.02, 0.06 - camY * 0.0003));

    const earthFactor = 0.3;
    const moonFactor = 1.4;
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.04;
      earthRef.current.position.y = -25 + Math.sin(t * 0.3) * 0.8;
      earthRef.current.position.x = Math.sin(t * 0.2) * 0.5 + p * earthFactor * 2;
    }
    if (sunRef.current) {
      sunRef.current.rotation.y += delta * 0.02;
      sunRef.current.position.x = 50 + Math.sin(t * 0.15) * 2;
      sunRef.current.position.y = 40 + Math.cos(t * 0.12) * 1.5;
    }
    if (moonRef.current) {
      moonRef.current.rotation.y += delta * 0.06;
      moonRef.current.position.y = 95 + Math.sin(t * 0.4) * 1;
      moonRef.current.position.x = Math.sin(t * 0.25) * 3 + p * moonFactor * 4;
    }
    if (lightRef.current) {
      lightRef.current.position.x = Math.sin(t * 0.3) * 5;
      if (isMobile) lightRef.current.castShadow = false;
      else lightRef.current.castShadow = true;
    }
  });

  const p = rocketProgress;
  const earthOpacity = p < 0.2 ? 0 : Math.min(1, (p - 0.2) / 0.18);
  const atmoOpacity = p < 0.4 ? 0 : Math.min(0.35, (p - 0.4) / 0.4);
  const sunOpacity = p < 0.6 ? 0 : Math.min(1, (p - 0.6) / 0.2);
  const moonOpacity = Math.min(1, Math.max(0, (p - 0.68) / 0.2));

  return (
    <>
      <directionalLight ref={lightRef} position={[10, 20, 10]} intensity={1.2} castShadow shadow-mapSize={[2048, 2048]} />
      <Starfield />
      {!isMobile && <Nebula />}
      <group ref={earthRef} position={[0, -25, -35]}>
        <mesh geometry={earthGeo}>
          <meshStandardMaterial
            color="#0d2130"
            emissive="#071a28"
            transparent
            opacity={earthOpacity}
            depthWrite={earthOpacity > 0.99}
          />
        </mesh>
        <mesh geometry={earthGeo} scale={1.02}>
          <meshBasicMaterial
            ref={atmoRef}
            color="#2a4a6a"
            transparent
            opacity={atmoOpacity * 0.5}
            depthWrite={false}
            side={THREE.BackSide}
          />
        </mesh>
      </group>
      <mesh ref={sunRef} position={[50, 40, -80]} geometry={sunGeo}>
        <meshBasicMaterial
          color="#ffdd88"
          transparent
          opacity={sunOpacity}
          depthWrite={sunOpacity > 0.99}
        />
      </mesh>
      <mesh ref={moonRef} position={[0, 95, -60]} geometry={moonGeo}>
        <meshStandardMaterial
          color="#4a4a4a"
          emissive="#252525"
          emissiveIntensity={0.4}
          transparent
          opacity={moonOpacity}
          depthWrite={moonOpacity > 0.99}
        />
      </mesh>
    </>
  );
}

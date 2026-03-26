"use client";

import { useRef, Suspense, useMemo, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useStore } from "@/store/store";
import { useSection } from "@/store/useScrollStore";
import SimpleRocket from "./SimpleRocket";
import RocketErrorBoundary from "./RocketErrorBoundary";
import Flame from "./Flame";
import Hero from "./Hero";

// MODEL PATH HERE — replace with your rocket body and rear GLB paths. Put files in public/models/.
const ROCKET_BODY_PATH = "/models/rocket-body.glb";
const ROCKET_REAR_PATH = "/models/rocket-rear.glb";

function microNoise(t, seed = 0) {
  return (
    Math.sin(t * 2.1 + seed) * Math.cos(t * 1.7 + seed * 0.5) +
    0.4 * Math.sin(t * 3.3 + seed)
  );
}

function RocketGLB() {
  const { rocketProgress } = useStore();
  const section = useSection();
  const groupRef = useRef();
  const rearRef = useRef();
  const legsRef = useRef();
  const legsScaleRef = useRef(0);
  const rocketLightRef = useRef();
  const boxGeo = useMemo(() => new THREE.BoxGeometry(0.04, 0.2, 0.04), []);
  const coneGeo = new THREE.ConeGeometry(0.25, 0.6, 16);

  const body = useGLTF(ROCKET_BODY_PATH, true);
  const rear = useGLTF(ROCKET_REAR_PATH, true);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (rocketLightRef.current) {
      rocketLightRef.current.intensity = 0.8;
    }
    const p = rocketProgress;
    const t = state.clock.elapsedTime;
    const contactIdle = section === "CONTACT";
    const wobble = contactIdle ? 0.008 : p < 0.25 ? 0.01 : p < 0.45 ? 0.005 : 0;
    const vibe = p < 0.1 || contactIdle;
    const micro = 0.003 * microNoise(t, 0);
    groupRef.current.position.x =
      Math.sin(t * 8) * (vibe ? 0.008 : wobble) + micro;
    groupRef.current.position.z =
      Math.sin(t * 6) * (vibe ? 0.006 : wobble * 0.8) +
      0.0015 * microNoise(t, 5);
    groupRef.current.rotation.z =
      0.002 * microNoise(t, 3) + Math.sin(t * 6) * 0.004;
    groupRef.current.rotation.x = Math.sin(t * 4) * 0.003;
    groupRef.current.position.y = 0.0012 * microNoise(t * 0.9, 7);
    if (rearRef.current) {
      if (p > 0.7) {
        rearRef.current.position.y -= delta * 2.5;
        rearRef.current.rotation.x += delta * 0.4;
        rearRef.current.rotation.z += delta * 0.2;
      }
    }
    if (legsRef.current && p > 0.82) {
      legsScaleRef.current = Math.min(1, legsScaleRef.current + delta * 2.5);
      legsRef.current.scale.setScalar(legsScaleRef.current);
    }
  });

  const showLegs = rocketProgress > 0.82;

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <pointLight
        ref={rocketLightRef}
        position={[0, 0, 2]}
        intensity={0.8}
        color="#a0c0ff"
        distance={15}
      />
      <group ref={rearRef} position={[0, -0.5, 0]}>
        <primitive object={rear.scene.clone()} />
      </group>
      <primitive object={body.scene.clone()} />
      <mesh position={[0, 1.2, 0]} geometry={coneGeo}>
        <meshStandardMaterial color="#999" />
      </mesh>
      {/* small red pyramid mounted on the rocket */}
      <mesh position={[0, 0.95, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.12, 0.2, 4]} />
        <meshStandardMaterial color="#ff4444" metalness={0.2} roughness={0.5} />
      </mesh>
      <Hero />
      <Flame />
      {showLegs && (
        <group ref={legsRef} position={[0, -0.3, 0]} scale={0}>
          <mesh position={[0.2, 0, 0.1]} geometry={boxGeo}>
            <meshStandardMaterial color="#333" />
          </mesh>
          <mesh position={[-0.2, 0, 0.1]} geometry={boxGeo}>
            <meshStandardMaterial color="#333" />
          </mesh>
          <mesh position={[0, 0, -0.15]} geometry={boxGeo}>
            <meshStandardMaterial color="#333" />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default function Rocket() {
  const [glbAvailable, setGlbAvailable] = useState(null);

  useEffect(() => {
    fetch(ROCKET_BODY_PATH)
      .then((r) => setGlbAvailable(r.ok))
      .catch(() => setGlbAvailable(false));
  }, []);

  if (glbAvailable === null) {
    return (
      <>
        <SimpleRocket />
        <Hero />
      </>
    );
  }
  if (glbAvailable === false) {
    return (
      <>
        <SimpleRocket />
        <Hero />
      </>
    );
  }

  return (
    <RocketErrorBoundary>
      <Suspense
        fallback={
          <>
            <SimpleRocket />
            <Hero />
          </>
        }
      >
        <RocketGLB />
      </Suspense>
    </RocketErrorBoundary>
  );
}

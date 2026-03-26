'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/store';

const MAX_DESKTOP = 900;
const MAX_MOBILE = 200;
const NOZZLE_Y = -0.85;
const ANGLE_15 = Math.tan((15 * Math.PI) / 180);
const TURBULENCE = 0.018;
const SPREAD_GROWTH = 0.012;
const BACKPRESSURE_RATIO = 0.08;

function pseudoNoise(seed, t) {
  return Math.sin(seed * 7.1 + t) * Math.cos(seed * 3.3 + t * 1.7);
}

function lerp(a, b, t) {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

export default function Smoke() {
  const { rocketProgress, uiFocus, isMobile } = useStore();
  const ref = useRef();
  const timeRef = useRef(0);
  const smokeOpacityRef = useRef(1);
  const MAX = isMobile ? MAX_MOBILE : MAX_DESKTOP;
  const { positions, velocities, seeds } = useMemo(() => {
    const count = isMobile ? MAX_MOBILE : MAX_DESKTOP;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const sds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const cone = i < count * 0.4 ? 0 : i < count * 0.7 ? 1 : 2;
      const seed = Math.random() * 1000;
      sds[i] = seed;
      const rx = (Math.random() - 0.5) * 0.25;
      const rz = (Math.random() - 0.5) * 0.25;
      pos[i * 3] = cone === 1 ? -0.12 + rx : cone === 2 ? 0.12 + rx : rx;
      pos[i * 3 + 1] = NOZZLE_Y + (Math.random() - 0.5) * 0.1;
      pos[i * 3 + 2] = rz;
      const vyBase = -(0.7 + Math.random() * 0.6);
      const vy = Math.random() < BACKPRESSURE_RATIO ? 0.15 + Math.random() * 0.1 : vyBase;
      let vx = (Math.random() - 0.5) * 0.08;
      let vz = (Math.random() - 0.5) * 0.08;
      if (cone === 1) {
        vx = ANGLE_15 * Math.abs(vyBase) * (0.8 + Math.random() * 0.4);
        vz *= 0.5;
      } else if (cone === 2) {
        vx = -ANGLE_15 * Math.abs(vyBase) * (0.8 + Math.random() * 0.4);
        vz *= 0.5;
      }
      vel[i * 3] = vx;
      vel[i * 3 + 1] = vy;
      vel[i * 3 + 2] = vz;
    }
    return { positions: pos, velocities: vel, seeds: sds };
  }, [isMobile]);

  useFrame((_, delta) => {
    if (!ref.current?.geometry) return;
    const p = rocketProgress;
    timeRef.current += delta;
    const t = timeRef.current;
    const posArr = ref.current.geometry.attributes.position.array;
    const velAttr = ref.current.geometry.attributes.velocity;
    if (!velAttr) return;
    const velArr = velAttr.array;
    const density = p < 0.1 ? 1 : p < 0.2 ? 0.9 : p < 0.5 ? 0.75 : Math.max(0.2, 0.7 - p * 0.7);
    const coneTight = p < 0.15 ? 0.7 : 1;

    const count = ref.current.geometry.attributes.position.count;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const iy = ix + 1;
      const iz = ix + 2;
      const seed = seeds[i];
      const vx = velArr[ix];
      const vy = velArr[iy];
      const vz = velArr[iz];
      const distFromNozzle = Math.abs(posArr[iy] - NOZZLE_Y);
      const spread = 1 + distFromNozzle * SPREAD_GROWTH * coneTight;
      const nx = pseudoNoise(seed, t);
      const ny = pseudoNoise(seed + 100, t * 1.3);
      const nz = pseudoNoise(seed + 200, t * 0.9);
      velArr[ix] = vx + nx * TURBULENCE + (posArr[ix] * 0.02 * spread);
      velArr[iy] = vy + ny * TURBULENCE;
      velArr[iz] = vz + nz * TURBULENCE + (posArr[iz] * 0.02 * spread);
      posArr[ix] += velArr[ix] * delta * 2.2;
      posArr[iy] += velArr[iy] * delta * 2.2;
      posArr[iz] += velArr[iz] * delta * 2.2;
      if (posArr[iy] > 3 || posArr[iy] < -4.5) {
        if (uiFocus && Math.random() > 0.35) continue;
        const cone = i < count * 0.4 ? 0 : i < count * 0.7 ? 1 : 2;
        posArr[ix] = cone === 1 ? -0.12 + (Math.random() - 0.5) * 0.2 : cone === 2 ? 0.12 + (Math.random() - 0.5) * 0.2 : (Math.random() - 0.5) * 0.2;
        posArr[iy] = NOZZLE_Y + (Math.random() - 0.5) * 0.08;
        posArr[iz] = (Math.random() - 0.5) * 0.2;
        const vyBase = -(0.7 + Math.random() * 0.6);
        velArr[ix] = cone === 1 ? ANGLE_15 * Math.abs(vyBase) * 0.9 : cone === 2 ? -ANGLE_15 * Math.abs(vyBase) * 0.9 : (Math.random() - 0.5) * 0.06;
        velArr[iy] = Math.random() < BACKPRESSURE_RATIO ? 0.12 : vyBase;
        velArr[iz] = (Math.random() - 0.5) * 0.06;
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    ref.current.geometry.attributes.velocity.needsUpdate = true;
    const baseOpacity = (0.5 + density * 0.5) * (p < 0.72 ? 1 : Math.max(0, 1 - (p - 0.72) / 0.28));
    smokeOpacityRef.current = lerp(smokeOpacityRef.current, uiFocus ? 0.15 : 1, uiFocus ? 0.06 : 0.05);
    ref.current.material.opacity = Math.max(0, baseOpacity * smokeOpacityRef.current);
  });

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    return g;
  }, [positions, velocities]);

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.16,
        color: '#b8b8b8',
        transparent: true,
        opacity: 0.82,
        sizeAttenuation: true,
        depthWrite: false,
      }),
    []
  );

  return (
    <points ref={ref} geometry={geometry} material={material} />
  );
}

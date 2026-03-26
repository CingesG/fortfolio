'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/store';

const COUNT_DESKTOP = 600;
const COUNT_MOBILE = 150;
const COUNT_FAR_DESKTOP = 4000;
const COUNT_FAR_MOBILE = 100;

export default function Starfield() {
  const { rocketProgress, isMobile } = useStore();
  const ref = useRef();
  const farRef = useRef();
  const farYRef = useRef(0);
  const countNear = isMobile ? COUNT_MOBILE : COUNT_DESKTOP;
  const countFar = isMobile ? COUNT_FAR_MOBILE : COUNT_FAR_DESKTOP;
  const { positions, sizes } = useMemo(() => {
    const cnt = COUNT_DESKTOP;
    const pos = new Float32Array(cnt * 3);
    const siz = new Float32Array(cnt);
    const r = 200;
    const d = 80;
    for (let i = 0; i < cnt; i++) {
      const phi = Math.acos(-1 + Math.random() * 2);
      const theta = Math.random() * Math.PI * 2;
      const rad = r + Math.random() * d;
      pos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = rad * Math.cos(phi);
      siz[i] = 0.5 * (0.8 + Math.random() * 0.4);
    }
    return { positions: pos, sizes: siz };
  }, []);

  const { positionsFar, sizesFar } = useMemo(() => {
    const cnt = COUNT_FAR_DESKTOP;
    const pos = new Float32Array(cnt * 3);
    const siz = new Float32Array(cnt);
    const r = 220;
    const d = 100;
    for (let i = 0; i < cnt; i++) {
      const phi = Math.acos(-1 + Math.random() * 2);
      const theta = Math.random() * Math.PI * 2;
      const rad = r + Math.random() * d;
      pos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = rad * Math.cos(phi);
      siz[i] = 0.2 * (0.8 + Math.random() * 0.4);
    }
    return { positionsFar: pos, sizesFar: siz };
  }, []);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uBaseOpacity: { value: 0.5 },
  }), []);

  const uniformsFar = useMemo(() => ({
    uTime: { value: 0 },
    uBaseOpacity: { value: 0.35 },
  }), []);

  const materialRef = useRef();

  const baseOpacityRaw = 0.4 + rocketProgress * 0.55;
  const baseOpacity = baseOpacityRaw;
  const parallax = 1 + rocketProgress * 0.12;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const delta = state.clock.getDelta();
    if (ref.current?.geometry) ref.current.geometry.setDrawRange(0, countNear);
    if (farRef.current?.geometry) farRef.current.geometry.setDrawRange(0, countFar);
    uniforms.uTime.value = t;
    uniforms.uProgress.value = rocketProgress;
    uniforms.uBaseOpacity.value = baseOpacity;
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = t;
      materialRef.current.uniforms.uProgress.value = rocketProgress;
      materialRef.current.uniforms.uBaseOpacity.value = baseOpacity;
    }
    uniformsFar.uTime.value = t;
    uniformsFar.uBaseOpacity.value = baseOpacity * 0.7;
    farYRef.current -= delta * 2;
    if (farYRef.current < -80) farYRef.current += 80;
    if (farRef.current) farRef.current.position.y = farYRef.current;
  });

  const vert = `
    attribute float size;
    varying float vOpacity;
    uniform float uTime;
    uniform float uProgress;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = size * (2.0 / -mv.z) * (0.88 + 0.28 * sin(uTime * 1.0 + position.x * 0.015 + position.y * 0.015));
      vOpacity = 0.65 + 0.4 * sin(uTime * 1.4 + position.x * 0.025 + position.y * 0.025);
      gl_Position = projectionMatrix * mv;
    }
  `;
  const frag = `
    varying float vOpacity;
    uniform float uBaseOpacity;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      float a = 1.0 - smoothstep(0.0, 0.4, d);
      gl_FragColor = vec4(1.0, 1.0, 1.05, a * vOpacity * uBaseOpacity);
    }
  `;

  return (
    <>
      <points ref={ref} scale={parallax}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={COUNT_DESKTOP} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-size" count={COUNT_DESKTOP} array={sizes} itemSize={1} />
        </bufferGeometry>
        <shaderMaterial
          ref={materialRef}
          transparent
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={vert}
          fragmentShader={frag}
        />
      </points>
      <points ref={farRef} scale={parallax * 1.1}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={COUNT_FAR_DESKTOP} array={positionsFar} itemSize={3} />
          <bufferAttribute attach="attributes-size" count={COUNT_FAR_DESKTOP} array={sizesFar} itemSize={1} />
        </bufferGeometry>
        <shaderMaterial
          transparent
          depthWrite={false}
          uniforms={uniformsFar}
          vertexShader={vert}
          fragmentShader={frag}
        />
      </points>
    </>
  );
}

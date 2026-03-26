import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";

export default function Sparks({ active = false, count = 48, spread = 0.28 }) {
  const ref = useRef();
  const positions = useMemo(() => new Float32Array(count * 3), [count]);
  const velocities = useMemo(() => new Float32Array(count * 3), [count]);
  const life = useMemo(() => new Float32Array(count), [count]);

  useMemo(() => {
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread;
      positions[i * 3 + 1] = -0.6 - Math.random() * 0.3;
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread;
      velocities[i * 3] = (Math.random() - 0.5) * 0.03;
      velocities[i * 3 + 1] = 0.02 + Math.random() * 0.06;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
      life[i] = Math.random() * 0.6;
    }
  }, [count, spread, positions, velocities, life]);

  useFrame((_, dt) => {
    if (!ref.current) return;
    const pos = positions;
    const vel = velocities;
    let anyAlive = false;
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      if (active) {
        if (life[i] <= 0 && Math.random() < 0.02) {
          pos[idx] = (Math.random() - 0.5) * spread;
          pos[idx + 1] = -0.6;
          pos[idx + 2] = (Math.random() - 0.5) * spread;
          vel[idx] = (Math.random() - 0.5) * 0.03;
          vel[idx + 1] = 0.02 + Math.random() * 0.06;
          vel[idx + 2] = (Math.random() - 0.5) * 0.02;
          life[i] = 0.2 + Math.random() * 0.6;
        }
      }
      if (life[i] > 0) {
        anyAlive = true;
        pos[idx] += vel[idx] * dt;
        pos[idx + 1] += vel[idx + 1] * dt;
        pos[idx + 2] += vel[idx + 2] * dt;
        vel[idx + 1] += 0.02 * dt;
        life[i] -= dt;
      }
    }
    try {
      if (
        ref.current.geometry &&
        ref.current.geometry.attributes &&
        ref.current.geometry.attributes.position
      ) {
        ref.current.geometry.attributes.position.needsUpdate = true;
      }
      if (ref.current.material)
        ref.current.material.opacity = active ? 0.95 : 0.0;
      ref.current.visible = active || anyAlive;
    } catch (err) {
      // prevent particle update errors from bubbling and breaking the app
      // log minimal info to console so user can paste it if helpful
      // eslint-disable-next-line no-console
      console.error(
        "Sparks update error (ignored):",
        err && err.message ? err.message : err,
      );
    }
  });

  return (
    <points ref={ref} position={[0, 0, 0]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        color="#ffb07a"
        transparent
        opacity={0.9}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

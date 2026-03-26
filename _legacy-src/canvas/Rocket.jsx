import { useRef, useMemo, Component, Suspense } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useStore } from "../store/store";

// MODEL PATH HERE
const ROCKET_GLB_PATH = "/models/rocket.glb";

const LAUNCHPAD_Y = -2;
const ROCKET_HEIGHT_RANGE = 120;
const SHAKE_AMP = 0.02;
const SHAKE_FREQ = 14;
const STAGE_DETACH = 0.45;
const STAGE_FALL_SPEED = 2;
const STAGE_ROT_SPEED = 0.5;
const BODY_LERP = 0.06;
const LEGS_DEPLOY = 0.82;

class ErrorBoundary extends Component {
  state = { error: false };
  static getDerivedStateFromError = () => ({ error: true });
  render() {
    return this.state.error ? this.props.fallback : this.props.children;
  }
}

function BodyGLB() {
  const { scene } = useGLTF(ROCKET_GLB_PATH);
  const clone = useMemo(() => scene.clone(), [scene]);
  return <primitive object={clone} />;
}

function BodyProcedural() {
  const g = useMemo(() => {
    const group = new THREE.Group();
    const cone = new THREE.ConeGeometry(0.25, 0.5, 8);
    const cyl = new THREE.CylinderGeometry(0.2, 0.25, 0.8, 8);
    const m1 = new THREE.Mesh(
      cone,
      new THREE.MeshStandardMaterial({
        color: "#c0c0c0",
        metalness: 0.8,
        roughness: 0.3,
      }),
    );
    m1.rotation.x = Math.PI;
    m1.position.y = 0.65;
    const m2 = new THREE.Mesh(
      cyl,
      new THREE.MeshStandardMaterial({
        color: "#e0e0e0",
        metalness: 0.7,
        roughness: 0.4,
      }),
    );
    m2.position.y = 0.2;
    group.add(m1, m2);
    return group;
  }, []);
  return <primitive object={g} />;
}

function RearStageProcedural() {
  const mesh = useMemo(() => {
    const cyl = new THREE.CylinderGeometry(0.15, 0.2, 0.4, 8);
    return new THREE.Mesh(
      cyl,
      new THREE.MeshStandardMaterial({
        color: "#888",
        metalness: 0.8,
        roughness: 0.3,
      }),
    );
  }, []);
  return <primitive object={mesh} position={[0, -0.5, 0]} />;
}

function EngineFlame({ visible }) {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current || !visible) return;
    ref.current.scale.y =
      0.35 * (0.9 + Math.sin(state.clock.elapsedTime * 12) * 0.1);
    ref.current.material.opacity =
      0.8 * (0.85 + Math.sin(state.clock.elapsedTime * 8) * 0.15);
  });
  return (
    <mesh
      ref={ref}
      position={[0, -0.95, 0]}
      scale={[0.18, 0.35, 0.18]}
      visible={visible}
    >
      <coneGeometry args={[1, 2, 12]} />
      <meshBasicMaterial
        color="#ff8822"
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function RocketLegs({ deploy }) {
  const angle = deploy ? Math.PI / 2.2 : 0;
  return (
    <group position={[0, -0.75, 0]}>
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          position={[
            0.22 * Math.cos((i * 2 * Math.PI) / 3),
            0,
            0.22 * Math.sin((i * 2 * Math.PI) / 3),
          ]}
          rotation={[0, (i * 2 * Math.PI) / 3, 0]}
        >
          <mesh position={[0, -0.12, 0]} rotation={[angle, 0, 0]}>
            <boxGeometry args={[0.06, 0.2, 0.04]} />
            <meshStandardMaterial
              color="#666"
              metalness={0.7}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function Rocket() {
  const { rocketProgress, rocketY } = useStore();
  const groupRef = useRef();
  const timeRef = useRef(0);
  const stageDetached = useRef(false);
  const stageWorldY = useRef(0);

  const showFlame = rocketProgress > 0.15;
  const showAttachedStage = rocketProgress < STAGE_DETACH;
  const legsDeploy = rocketProgress > LEGS_DEPLOY;

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;

    let shakeX = 0;
    let shakeZ = 0;
    if (rocketProgress < 0.15) {
      shakeX = Math.sin(timeRef.current * SHAKE_FREQ) * SHAKE_AMP;
      shakeZ = Math.cos(timeRef.current * SHAKE_FREQ * 1.1) * SHAKE_AMP;
    }
    groupRef.current.position.x = shakeX;
    groupRef.current.position.z = shakeZ;

    if (rocketProgress >= STAGE_DETACH && !stageDetached.current) {
      stageDetached.current = true;
      stageWorldY.current = rocketY - 0.6;
    }
  });

  return (
    <>
      <group ref={groupRef} position={[0, 0, 0]} scale={1.2}>
        <group>
          <Suspense fallback={<BodyProcedural />}>
            <ErrorBoundary fallback={<BodyProcedural />}>
              <BodyGLB />
            </ErrorBoundary>
          </Suspense>
        </group>
        {showAttachedStage && (
          <group>
            <ErrorBoundary fallback={<RearStageProcedural />}>
              <RearStageProcedural />
            </ErrorBoundary>
          </group>
        )}
        {/* small red pyramid mounted on the rocket */}
        <mesh position={[0, 0.95, 0]} rotation={[0, 0, 0]}>
          <coneGeometry args={[0.12, 0.2, 4]} />
          <meshStandardMaterial
            color="#ff4444"
            metalness={0.2}
            roughness={0.5}
          />
        </mesh>
        <EngineFlame visible={showFlame} />
        <RocketLegs deploy={legsDeploy} />
      </group>
      {stageDetached.current && <FallingStage initialY={stageWorldY.current} />}
    </>
  );
}

function FallingStage({ initialY }) {
  const ref = useRef();
  const yRef = useRef(initialY);
  const rotRef = useRef(0);
  useFrame((_, delta) => {
    if (!ref.current) return;
    yRef.current -= delta * STAGE_FALL_SPEED;
    rotRef.current += delta * STAGE_ROT_SPEED;
    ref.current.position.y = yRef.current;
    ref.current.rotation.x = rotRef.current * 0.6;
    ref.current.rotation.z = rotRef.current * 0.4;
  });
  return (
    <group ref={ref} position={[0, initialY, 0]} scale={1.2}>
      <mesh>
        <cylinderGeometry args={[0.15, 0.2, 0.4, 8]} />
        <meshStandardMaterial color="#888" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

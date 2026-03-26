import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "../store/store";
import { useSectionPhase } from "../store/store";
import {
  EffectComposer,
  DepthOfField,
  Bloom,
  Vignette,
} from "@react-three/postprocessing";
import Lights from "./Lights";
import Rocket from "./Rocket";
import Smoke from "./Smoke";
import Environment from "./Environment";
import WorldUI from "./WorldUI";

const ROCKET_Y_MIN = 0;
const ROCKET_Y_MAX = 120;
const CAMERA_OFFSET_Z = 10;
const CAMERA_LERP = 0.08;
const SHAKE_LAUNCH_END = 0.2;
const SHAKE_AMP = 0.03;
const FOV_LOW = 48;
const FOV_HIGH = 58;
const FOV_LERP = 0.05;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export default function Experience({ onSceneReady }) {
  const { rocketProgress, setRocketY } = useStore();
  const { contact } = useSectionPhase();
  const ready = useRef(false);
  const rocketContainerRef = useRef();
  const cameraShakeRef = useRef({ x: 0, y: 0 });
  const fovRef = useRef(FOV_LOW);
  const timeRef = useRef(0);

  useFrame((state, delta) => {
    timeRef.current += delta;
    if (!ready.current) {
      ready.current = true;
      onSceneReady?.();
    }

    const rocketY = lerp(ROCKET_Y_MIN, ROCKET_Y_MAX, rocketProgress);
    setRocketY(rocketY);

    if (rocketContainerRef.current) {
      rocketContainerRef.current.position.y = rocketY;
    }

    const camera = state.camera;
    // when contact section is active, move camera closer and slightly higher
    const targetCamY = contact ? rocketY + 2.2 : rocketY;
    const targetCamZ = contact ? 6 : CAMERA_OFFSET_Z;
    camera.position.y += (targetCamY - camera.position.y) * CAMERA_LERP;
    camera.position.z += (targetCamZ - camera.position.z) * CAMERA_LERP;
    camera.position.x += (0 - camera.position.x) * CAMERA_LERP;

    if (rocketProgress < SHAKE_LAUNCH_END) {
      const t = rocketProgress / SHAKE_LAUNCH_END;
      const amp = SHAKE_AMP * (1 - t);
      cameraShakeRef.current.x = Math.sin(timeRef.current * 18) * amp;
      cameraShakeRef.current.y = Math.cos(timeRef.current * 13) * amp;
    } else {
      cameraShakeRef.current.x += (0 - cameraShakeRef.current.x) * 0.1;
      cameraShakeRef.current.y += (0 - cameraShakeRef.current.y) * 0.1;
    }
    camera.position.x += cameraShakeRef.current.x;
    camera.position.y += cameraShakeRef.current.y;

    const targetFov = contact ? 44 : rocketProgress > 0.3 ? FOV_HIGH : FOV_LOW;
    fovRef.current += (targetFov - fovRef.current) * FOV_LERP;
    camera.fov = fovRef.current;
    camera.updateProjectionMatrix();

    camera.lookAt(0, rocketY, 0);
  });

  return (
    <>
      <Lights />
      <Environment />
      <group ref={rocketContainerRef} position={[0, 0, 0]}>
        <Rocket />
        <Smoke />
      </group>
      <WorldUI />
      <EffectComposer>
        {/* depth of field - focus on near scene when contact active */}
        <DepthOfField
          focusDistance={contact ? 0.02 : 0.6}
          focalLength={0.05}
          bokehScale={contact ? 4 : 1}
        />
        <Bloom luminanceThreshold={0.8} intensity={0.15} kernelSize={5} />
        <Vignette eskil={false} offset={0.3} darkness={0.35} />
      </EffectComposer>
      {/* cinematic final look — debug helpers removed */}
    </>
  );
}

"use client";

import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import * as THREE from "three";
import {
  EffectComposer,
  Vignette,
  Bloom,
  Noise,
  DepthOfField,
} from "@react-three/postprocessing";
import { useStore } from "@/store/store";
import { getSectionFromProgress } from "@/store/useScrollStore";
import { CONTACT_START, CONTACT_FADE_SPAN, MENU_SECTION_TARGETS } from "@/constants/sections";
import Lights from "./Lights";
import Rocket from "./Rocket";
import Environment from "./Environment";
import WorldUI from "./WorldUI";
import HeatDistortion from "./HeatDistortion";
import Clouds from "./Clouds";
import MoonDust from "./MoonDust";
import EngineGlow from "./EngineGlow";
import Satellite from "./Satellite";
import Sparks from "./Sparks";
import FloatingOrb from "./FloatingOrb";
import FloatingRings from "./FloatingRings";

const CAMERA_OFFSET_Z_BASE = 10;
const CAMERA_LERP = 0.055;
const OFFSET_LERP = 0.06;
const FOV_LOW = 48;
const FOV_HIGH = 56;
const FOV_LERP = 0.04;
const CONTACT_CAM_Y = 20;
const CONTACT_LOOK_Y = 18;
const CONTACT_CAM_Z_PULL = 2.5;
const CONTACT_CARD_DIST = 1.5;

function unlockAudio() {
  try {
    const Ctx =
      typeof window !== "undefined" &&
      (window.AudioContext || window.webkitAudioContext);
    if (Ctx) {
      const ctx = new Ctx();
      if (ctx.resume) ctx.resume();
    }
  } catch (_) {}
}

const ROCKET_X_BY_SECTION = {
  HOME: 0,
  SKILLS: -2.5,
  PROJECTS: -2.5,
  ABOUT: -2,
  CONTACT: 0,
};

const CAMERA_X_BY_SECTION = {
  HOME: 0,
  SKILLS: 1.5,
  PROJECTS: -1.5,
  ABOUT: 1,
  CONTACT: 0,
};

function getCameraZ(section, p) {
  if (section !== "CONTACT") return CAMERA_OFFSET_Z_BASE;
  const t = p > CONTACT_START ? Math.min(1, (p - CONTACT_START) / CONTACT_FADE_SPAN) : 0;
  return CAMERA_OFFSET_Z_BASE - CONTACT_CAM_Z_PULL * t;
}

function easeRocketProgress(t) {
  return Math.pow(t, 0.82);
}

function lerp(a, b, t) {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

export default function Experience({ onSceneReady }) {
  const rocketProgress = useStore((s) => s.rocketProgress);
  const masterProgress = useStore((s) => s.masterProgress);
  const section = useStore((s) => s.section);
  const menuDrivenSection = useStore((s) => s.menuDrivenSection);
  const setMenuDrivenSection = useStore((s) => s.setMenuDrivenSection);
  const uiFocus = useStore((s) => s.uiFocus);
  const isMobile = useStore((s) => s.isMobile);
  const setRocketY = useStore((s) => s.setRocketY);
  const setRocketProgress = useStore((s) => s.setRocketProgress);
  const setMaster = useStore((s) => s.setMaster);
  const ready = useRef(false);
  const rocketContainerRef = useRef();
  const cameraShakeRef = useRef({ x: 0, y: 0 });
  const fovRef = useRef(FOV_LOW);
  const timeRef = useRef(0);
  const rocketXRef = useRef(0);
  const cameraXRef = useRef(0);
  const cameraZRef = useRef(CAMERA_OFFSET_Z_BASE);
  const progressRef = useRef({ value: 0 });

  useEffect(() => {
    window.addEventListener("touchstart", unlockAudio, { passive: true });
    return () => window.removeEventListener("touchstart", unlockAudio);
  }, []);

  useEffect(() => {
    if (menuDrivenSection == null || section !== menuDrivenSection) return;
    const target = MENU_SECTION_TARGETS[section];
    if (target === undefined) return;
    setMenuDrivenSection(null);
    progressRef.current.value = rocketProgress;
    gsap.to(progressRef.current, {
      value: target,
      duration: 1.8,
      ease: "power3.inOut",
      onUpdate: function () {
        const v = progressRef.current.value;
        setRocketProgress(v);
        setMaster(v);
      },
    });
  }, [
    section,
    menuDrivenSection,
    rocketProgress,
    setRocketProgress,
    setMaster,
    setMenuDrivenSection,
  ]);

  const { scene } = useThree();

  useFrame((state, delta) => {
    timeRef.current += delta;
    if (!ready.current) {
      ready.current = true;
      onSceneReady?.();
    }
    scene.background = new THREE.Color("#02030a");

    const p = rocketProgress;
    const sectionFromProgress = getSectionFromProgress(p);

    const rocketY = lerp(-4, 24, masterProgress);
    setRocketY(rocketY);

    let targetX = 0;
    if (masterProgress > 0.3 && masterProgress < 0.5) targetX = -2;
    if (masterProgress > 0.5 && masterProgress < 0.7) targetX = 2;
    if (masterProgress > 0.7) targetX = -2;

    const targetRocketX =
      uiFocus && uiFocus !== "home"
        ? 2.4
        : (ROCKET_X_BY_SECTION[sectionFromProgress] ?? 0);
    const targetCamX =
      uiFocus && uiFocus !== "home"
        ? -1.8
        : (CAMERA_X_BY_SECTION[sectionFromProgress] ?? 0);
    const targetCamZ = getCameraZ(sectionFromProgress, p);

    rocketXRef.current += (targetX - rocketXRef.current) * 0.08;
    cameraXRef.current +=
      (targetCamX - cameraXRef.current) * (uiFocus ? 0.03 : OFFSET_LERP);
    cameraZRef.current +=
      (targetCamZ - cameraZRef.current) *
      (sectionFromProgress === "CONTACT" ? 0.03 : OFFSET_LERP);

    if (rocketContainerRef.current) {
      rocketContainerRef.current.position.x = rocketXRef.current;
      rocketContainerRef.current.position.y = rocketY;
      const eased = easeRocketProgress(p);
      const scale = 1 + eased * 0.025;
      rocketContainerRef.current.scale.setScalar(scale);
    }

    const camera = state.camera;
    const rocket = rocketContainerRef.current;
    if (rocket) {
      camera.position.x += (rocket.position.x * 0.6 - camera.position.x) * 0.04;
    }
    const inContact = sectionFromProgress === "CONTACT" && p > CONTACT_START;
    const targetCamY = inContact
      ? CONTACT_CAM_Y
      : !isMobile && p >= 0.8
        ? rocketY + 18 * Math.min(1, (p - 0.8) / 0.2)
        : rocketY;
    camera.position.y += (targetCamY - camera.position.y) * CAMERA_LERP;
    if (isMobile) {
      camera.position.z += (12 - camera.position.z) * 0.04;
    } else {
      camera.position.z +=
        (cameraZRef.current - camera.position.z) * CAMERA_LERP;
    }

    const thrustShake = p > 0.18 && p < 0.7;
    const ignitionShake = p > 0.17 && p < 0.28;
    let shakeAmp = inContact
      ? 0
      : ignitionShake
        ? 0.04
        : thrustShake
          ? 0.008
          : p < 0.45
            ? 0.01
            : 0;
    if (shakeAmp > 0) {
      cameraShakeRef.current.x = Math.sin(timeRef.current * 22) * shakeAmp;
      cameraShakeRef.current.y = Math.cos(timeRef.current * 19) * shakeAmp;
    } else {
      cameraShakeRef.current.x += (0 - cameraShakeRef.current.x) * 0.08;
      cameraShakeRef.current.y += (0 - cameraShakeRef.current.y) * 0.08;
    }
    camera.position.x += cameraShakeRef.current.x;
    camera.position.y += cameraShakeRef.current.y;
    if (p >= 0.22 && !inContact) {
      camera.position.x += Math.sin(timeRef.current * 0.6) * 0.02;
      camera.position.y += Math.sin(timeRef.current * 0.4) * 0.015;
    }

    let targetFov = p > 0.45 ? FOV_HIGH : FOV_LOW;
    let targetLookY = rocketY;
    if (!isMobile) {
      if (p >= 0.2 && p < 0.5) {
        targetFov = 48 + ((p - 0.2) / 0.3) * 8;
        targetLookY = rocketY + 2;
      } else if (p >= 0.5 && p < 0.8) {
        targetFov = 56;
        targetLookY = rocketY;
      } else if (p >= 0.8) {
        const t = (p - 0.8) / 0.2;
        targetFov = 56 - t * 10;
        targetLookY = rocketY - 8 * t;
      }
    }
    fovRef.current += (targetFov - fovRef.current) * FOV_LERP;
    camera.fov = fovRef.current;
    camera.updateProjectionMatrix();
    if (sectionFromProgress === "CONTACT" && p > CONTACT_START) {
      camera.lookAt(0, CONTACT_LOOK_Y, camera.position.z - CONTACT_CARD_DIST);
    } else if (rocket) {
      camera.lookAt(rocket.position);
    }
  });

  const sectionFromProgress = getSectionFromProgress(rocketProgress);
  const isContact = sectionFromProgress === "CONTACT";

  return (
    <>
      <Lights />
      <Environment />
      <group ref={rocketContainerRef} position={[0, 0, 0]} scale={1}>
        <Rocket />
        <EngineGlow />

        <Sparks active={true} count={48} spread={0.28} />
        <HeatDistortion />
        <MoonDust />
      </group>
      <Satellite />
      <Clouds />
      <FloatingOrb position={[3.2, 9, -2]} scale={0.9} color="#5088dd" />
      <FloatingOrb position={[-3, 16, -1.5]} scale={0.6} color="#70a0ee" />
      <FloatingRings position={[-2.5, 14, -1]} scale={1} />
      <WorldUI />
      <EffectComposer>
        <Bloom
          intensity={0.6}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
        />
        <Vignette offset={0.4} darkness={0.4} />
        <Noise opacity={0.02} />
        {isContact && (
          <DepthOfField
            focusDistance={0.02}
            focalLength={0.05}
            bokehScale={1.5}
            height={480}
          />
        )}
      </EffectComposer>
    </>
  );
}

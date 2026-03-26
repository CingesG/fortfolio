"use client";

import { useRef, useMemo, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Html, Float } from "@react-three/drei";
import { motion } from "framer-motion";
import { useStore, useSectionPhase } from "@/store/store";
import { userData } from "@/data/userData";
import { CONTACT_START, CONTACT_FADE_SPAN, SECTION_OPACITY_BANDS } from "@/constants/sections";
import Sparks from "./Sparks";
import CameraModel from "./CameraModel";

const PARALLAX = 0.15;
const OPACITY_TRANSITION = 1;
const OPACITY_LERP = 0.022;

const SECTION_SCALE = {
  HOME: 1.4,
  SKILLS: 1.15,
  PROJECTS: 2.0,
  ABOUT: 1.8,
  CONTACT: 0.92,
};

const SECTION_POSITIONS = [
  [0, 0, 2],
  [3.5, 6, 1],
  [2.2, 12, 2],
  [-5.5, 18, -4],
  [0, 18, -2],
];

const INFO_ENTER_FROM = { projects: 3, about: -3, contact: 0 };
const INFO_ACTIVE_SCALE = 1.2;
const INFO_INACTIVE_SCALE = 0.6;
const INFO_LERP = 0.04;

function bandOpacity(p, low, high, fade = 0.14) {
  if (p <= low - fade) return 0;
  if (p < low) return (p - (low - fade)) / fade;
  if (p <= high) return 1;
  if (p <= high + fade) return 1 - (p - high) / fade;
  return 0;
}

/** Returns [home, skills, projects, about, contact] opacity targets for progress p */
function getSectionOpacityTargets(p) {
  const homeFadeOut = 0.18;
  const home =
    p < 0.26 ? 1 - (p / 0.26) * 0.2 : Math.max(0, 1 - (p - 0.26) / homeFadeOut);
  const { skills: s, projects: pr, about: a } = SECTION_OPACITY_BANDS;
  const contact =
    p >= CONTACT_START ? Math.min(1, (p - CONTACT_START) / CONTACT_FADE_SPAN) : 0;
  const aboutFade = 0.26;
  return [
    home,
    bandOpacity(p, s.low, s.high),
    bandOpacity(p, pr.low, pr.high),
    bandOpacity(p, a.low, a.high, aboutFade),
    contact,
  ];
}

function HomeContent() {
  return (
    <div
      className="glass rounded-3xl p-8 md:p-12 text-center max-w-2xl"
      style={{ minWidth: 320 }}
    >
      <h1 className="font-display text-3xl md:text-5xl text-white mb-3 tracking-tight">
        {userData.displayName}
      </h1>
      <p className="text-white/70 text-base md:text-lg font-body">
        {userData.tagline}
      </p>
      <p className="text-white/50 text-xs mt-4">Scroll to explore</p>
    </div>
  );
}

function SkillsContent() {
  const selectedSkill = useStore((s) => s.selectedSkill);
  const setSelectedSkill = useStore((s) => s.setSelectedSkill);

  return (
    <div className="glass rounded-2xl p-4 max-w-full section-skills skills-compact">
      <div className="scanlines absolute inset-0 pointer-events-none opacity-[0.06]" aria-hidden />
      <h2 className="font-display text-lg text-white mb-3 text-center">Skills</h2>
      <div className="skills-buttons-grid">
        {userData.skills.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSelectedSkill(s)}
            className={`skill-btn glass rounded-lg px-2.5 py-1.5 text-white/90 text-xs transition-all duration-200 ${
              selectedSkill === s ? "skill-btn-active" : ""
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function ProjectsContent() {
  return (
    <div
      className="rounded-2xl p-6 relative overflow-hidden section-projects glass backdrop-blur-xl border border-white/20"
      style={{
        width: "clamp(260px, 70vw, 340px)",
        maxWidth: "70vw",
      }}
    >
      <div
        className="scanlines absolute inset-0 pointer-events-none opacity-[0.04]"
        aria-hidden
      />
      <h2
        className="font-display text-3xl mb-4 text-center text-white"
        style={{ fontSize: "1.5rem", fontWeight: 700 }}
      >
        Projects
      </h2>
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {userData.projects.map((p) => (
          <a
            key={p.title}
            href={p.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-xl p-3 transition-colors border border-white/25 hover:border-white/50 glass rounded-xl"
          >
            <h3
              className="font-display text-xl text-white"
              style={{ fontSize: "1.2rem", fontWeight: 600 }}
            >
              {p.title}
              {p.highlight ? " ★" : ""}
            </h3>
            <p
              className="text-base text-white/90"
              style={{ fontSize: "1rem", fontWeight: 500 }}
            >
              {p.description}
            </p>
          </a>
        ))}
      </div>
    </div>
  );
}

function AboutContent() {
  return (
    <div
      className="glass rounded-2xl p-6 max-w-md text-right section-about"
      style={{ minWidth: 300 }}
    >
      <h2
        className="font-display text-2xl text-white mb-3"
        style={{ fontSize: "1.5rem" }}
      >
        About
      </h2>
      <p className="text-white/90 font-body mb-2" style={{ fontSize: "1rem" }}>
        {userData.fullName}
      </p>
      <p className="text-white/70 font-body mb-4" style={{ fontSize: "1rem" }}>
        {userData.tagline}
      </p>
      <div className="flex flex-wrap gap-3 justify-end">
        {userData.socials.map(({ label, handle, url }) => (
          <a
            key={label}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/80 hover:text-cyan-400 rounded-lg"
            style={{ fontSize: "1rem" }}
          >
            {label}: {handle}
          </a>
        ))}
      </div>
    </div>
  );
}

function ContactContent({ rise }) {
  return (
    <div
      className="glass-contact section-contact contact-viewfinder contact-content-visible"
      style={{ transform: `translateY(${(1 - rise) * 8}px)` }}
    >
      <h2 className="font-display contact-title">Contact</h2>
      <div className="contact-list">
        <div className="contact-row">
          <span className="contact-icon" aria-hidden>📞</span>
          <p className="contact-text">+{userData.phone}</p>
        </div>
        <div className="contact-row">
          <span className="contact-icon" aria-hidden>✉️</span>
          <a className="contact-link" href={`mailto:${userData.email}`}>
            {userData.email}
          </a>
        </div>
        <div className="contact-socials">
          {userData.socials.map(({ label, url }) => (
            <a
              key={label}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-link contact-social-link"
            >
              <span className="contact-icon" aria-hidden>🔗</span>
              <span className="contact-social-label">{label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function Anchor({
  positionRef,
  opacity,
  children,
  threeChildren,
  distanceFactor,
  scale: scaleProp,
  floatRef,
  floatIntensity = 0.14,
  floatSpeed = 0.9,
  uiGlow,
}) {
  const style = useMemo(
    () => ({
      opacity,
      transition: `opacity ${OPACITY_TRANSITION}s cubic-bezier(0.22, 1, 0.36, 1), transform 1s cubic-bezier(0.22, 1, 0.36, 1)`,
      pointerEvents: opacity > 0.5 ? "auto" : "none",
      boxShadow: `0 0 ${uiGlow * 48}px rgba(120, 200, 255, ${Math.min(1, uiGlow * 0.75)})`,
    }),
    [opacity, uiGlow],
  );
  if (opacity <= 0) return null;
  return (
    <group ref={positionRef} scale={scaleProp}>
      <Float
        ref={floatRef}
        speed={floatSpeed}
        rotationIntensity={0}
        floatIntensity={floatIntensity}
      >
        <Html transform distanceFactor={distanceFactor} style={style}>
          {children}
        </Html>
      </Float>
      {threeChildren}
    </group>
  );
}

function lerp(a, b, t) {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

function SectionWrap({ children, wrap }) {
  return wrap ? <div style={wrap}>{children}</div> : children;
}

const PANEL_TRANSITION = { duration: 1.2, ease: [0.22, 1, 0.36, 1] };

export default function WorldUI() {
  const { rocketProgress, rocketY, uiFocus, setUiGlow, isMobile } = useStore();
  const { skills, projects, about, contact } = useSectionPhase();
  const camera = useThree((s) => s.camera);
  const timeRef = useRef(0);
  const floatRefs = useRef([...Array(5)].map(() => ({ current: null })));
  const positionRefs = useRef([...Array(5)].map(() => ({ current: null })));
  const _tmpVec = useMemo(() => new THREE.Vector3(), []);
  const lastFrameErrRef = useRef(0);
  const slideXRefs = useRef([0, 0, 0, 0, 0]);
  const infoScaleRefs = useRef([1, 1, 1]);
  const skillsFadeRef = useRef({ scale: 0.3, opacity: 0 });
  const [skillsFadeOpacity, setSkillsFadeOpacity] = useState(0);
  const opacityLerpRefs = useRef([0, 0, 0, 0, 0]);
  const [lerpedOpacities, setLerpedOpacities] = useState([0, 0, 0, 0, 0]);

  useFrame((_, delta) => {
    try {
      timeRef.current += delta;
      const breath = Math.sin(timeRef.current * 1.4) * 0.28 + Math.sin(timeRef.current * 2.1 + 1) * 0.1;
      setUiGlow(0.5 + breath);
      const p = rocketProgress;
      const targets = getSectionOpacityTargets(p);
      for (let i = 0; i < 5; i++) {
        opacityLerpRefs.current[i] = lerp(
          opacityLerpRefs.current[i],
          targets[i],
          OPACITY_LERP,
        );
      }
      setLerpedOpacities([...opacityLerpRefs.current]);
      const infoKeys = ["projects", "about", "contact"];
      const sectionScales = [
        SECTION_SCALE.PROJECTS,
        SECTION_SCALE.ABOUT,
        SECTION_SCALE.CONTACT,
      ];
      [2, 3, 4].forEach((i, j) => {
        const key = infoKeys[j];
        const active = uiFocus === key;
        const op = opacityLerpRefs.current[i];
        const noFocusScale = sectionScales[j] * (op < 1 ? 0.92 + op * 0.08 : 1);
        const targetScale = uiFocus
          ? active
            ? INFO_ACTIVE_SCALE
            : INFO_INACTIVE_SCALE
          : noFocusScale;
        const targetSlide = uiFocus ? (active ? 0 : INFO_ENTER_FROM[key]) : 0;
        infoScaleRefs.current[j] = lerp(
          infoScaleRefs.current[j],
          targetScale,
          INFO_LERP,
        );
        slideXRefs.current[i] = lerp(
          slideXRefs.current[i],
          targetSlide,
          INFO_LERP,
        );
      });
      const camX = camera.position.x;
      positionRefs.current.forEach((ref, i) => {
        if (!ref.current) return;
        try {
          const slide = i >= 2 ? slideXRefs.current[i] : 0;
          const [bx, by, bz] = SECTION_POSITIONS[i];
          ref.current.position.x = bx + camX * PARALLAX + slide;
          ref.current.position.y = by;
          ref.current.position.z = bz;

          if (i === 4) {
            const contactOp = opacityLerpRefs.current[4];
            const inContact = contactOp > 0.12;
            if (inContact) {
              const frontZ = camera.position.z - 1.5;
              ref.current.position.z += (frontZ - ref.current.position.z) * 0.25;
            } else {
              ref.current.position.z = bz;
            }
            _tmpVec.subVectors(camera.position, ref.current.position);
            ref.current.rotation.x = -0.04 * Math.min(1, contactOp * 1.2);
            ref.current.rotation.y = inContact ? 0 : Math.atan2(_tmpVec.x, _tmpVec.z) || 0;
            ref.current.rotation.z = 0;
            const scaleMul = contactOp > 0.5 ? 1.05 : 0.9 + contactOp * 0.15;
            const contactScaleLocal =
              SECTION_SCALE.CONTACT *
              0.82 *
              (contactOp < 1 ? 0.92 + contactOp * 0.08 : 1) *
              (isMobile ? 0.75 : 1);
            const scalar = Math.min(1, contactScaleLocal * scaleMul);
            if (Number.isFinite(scalar)) ref.current.scale.setScalar(scalar);
            ref.current.renderOrder = contactOp > 0.05 ? 999 : ref.current.renderOrder;
          } else {
            ref.current.rotation.x = 0;
            ref.current.rotation.y = 0;
          }

          if (i === 1) {
            ref.current.scale.setScalar(skillsScale * skillsFadeRef.current.scale);
          } else if (i >= 2) {
            ref.current.scale.setScalar(infoScaleRefs.current[i - 2]);
          }
        } catch (err) {
          if (!lastFrameErrRef.current || Date.now() - lastFrameErrRef.current > 5000) {
            lastFrameErrRef.current = Date.now();
            console.error("WorldUI panel update:", err?.message ?? err);
          }
        }
      });
      const skillsVisible = opacityLerpRefs.current[1] > 0.15;
      const targetScale = skillsVisible ? 1 : 0.3;
      const targetOpacity = skillsVisible ? 1 : 0;
      skillsFadeRef.current.scale +=
        (targetScale - skillsFadeRef.current.scale) * 0.08;
      skillsFadeRef.current.opacity +=
        (targetOpacity - skillsFadeRef.current.opacity) * 0.08;
      setSkillsFadeOpacity(skillsFadeRef.current.opacity);
    } catch (err) {
      // throttle error logs so the console isn't flooded during scroll
      if (
        !lastFrameErrRef.current ||
        Date.now() - lastFrameErrRef.current > 5000
      ) {
        // eslint-disable-next-line no-console
        console.error(
          "WorldUI frame error (ignored):",
          err && err.message ? err.message : err,
        );
        lastFrameErrRef.current = Date.now();
      }
    }
  });

  const contactRise =
    rocketProgress >= CONTACT_START
      ? Math.min(1, (rocketProgress - CONTACT_START) / CONTACT_FADE_SPAN)
      : 0;
  const [homeOpacity, skillsOpacity, projectsOpacityRaw, aboutOpacityRaw, contactOpacityRaw] =
    lerpedOpacities;
  const projectsOpacity = projectsOpacityRaw;
  const aboutOpacity = aboutOpacityRaw;
  const contactOpacity = contactOpacityRaw;

  const mobileScale = isMobile ? 0.6 : 1;
  const enterScale = (opacity) => (opacity < 1 ? 0.92 + opacity * 0.08 : 1);
  const homeScale = SECTION_SCALE.HOME * enterScale(homeOpacity) * mobileScale;
  const skillsScale =
    SECTION_SCALE.SKILLS * enterScale(skillsOpacity) * mobileScale;
  const projectsScale =
    SECTION_SCALE.PROJECTS * enterScale(projectsOpacityRaw) * mobileScale;
  const aboutScale =
    SECTION_SCALE.ABOUT * enterScale(aboutOpacityRaw) * mobileScale;
  const contactScale =
    SECTION_SCALE.CONTACT * enterScale(contactOpacityRaw) * mobileScale;
  const uiGlow = useStore((s) => s.uiGlow);
  const mobileWrap = isMobile ? { fontSize: "0.7em", maxWidth: 280 } : null;

  return (
    <>
      <Anchor
        positionRef={positionRefs.current[0]}
        opacity={homeOpacity}
        distanceFactor={6}
        scale={homeScale}
        floatRef={floatRefs.current[0]}
        uiGlow={uiGlow}
      >
        <SectionWrap wrap={mobileWrap}><HomeContent /></SectionWrap>
      </Anchor>
      <Anchor
        positionRef={positionRefs.current[1]}
        opacity={skillsOpacity}
        distanceFactor={6}
        scale={skillsScale * skillsFadeOpacity}
        floatRef={floatRefs.current[1]}
        uiGlow={uiGlow}
      >
        <motion.div
          animate={{ x: skills ? 0 : 400, opacity: skills ? 1 : 0, scale: skills ? 1 : 0.8 }}
          transition={PANEL_TRANSITION}
        >
          <SectionWrap wrap={mobileWrap}><SkillsContent /></SectionWrap>
        </motion.div>
      </Anchor>
      <Anchor
        positionRef={positionRefs.current[2]}
        opacity={projectsOpacity}
        distanceFactor={5.2}
        scale={projectsScale}
        floatRef={floatRefs.current[2]}
        uiGlow={uiGlow}
      >
        <motion.div
          animate={{ x: projects ? 0 : -400, opacity: projects ? 1 : 0, scale: projects ? 1 : 0.8 }}
          transition={PANEL_TRANSITION}
        >
          <SectionWrap wrap={mobileWrap}><ProjectsContent /></SectionWrap>
        </motion.div>
      </Anchor>
      <Anchor
        positionRef={positionRefs.current[3]}
        opacity={aboutOpacity}
        distanceFactor={6.5}
        scale={aboutScale}
        floatRef={floatRefs.current[3]}
        uiGlow={uiGlow}
      >
        <motion.div
          animate={{ x: about ? 0 : 400, opacity: about ? 1 : 0, scale: about ? 1 : 0.8 }}
          transition={PANEL_TRANSITION}
        >
          <SectionWrap wrap={mobileWrap}><AboutContent /></SectionWrap>
        </motion.div>
      </Anchor>
      <Anchor
        positionRef={positionRefs.current[4]}
        opacity={contact ? 0 : contactOpacity}
        distanceFactor={7.5}
        scale={contactScale}
        floatRef={floatRefs.current[4]}
        floatIntensity={0.16}
        floatSpeed={0.5}
        uiGlow={uiGlow}
        threeChildren={
          <>
            <group position={[0.8, 0.2, 0.3]}>
              <CameraModel scale={1.2} position={[0, 0, 0]} />
            </group>
            <group position={[0, -0.6, 0]}>
              <Sparks active={contactOpacity > 0.05} />
            </group>
          </>
        }
      >
        <SectionWrap wrap={mobileWrap}>
          <ContactContent rise={contactRise} />
        </SectionWrap>
      </Anchor>
    </>
  );
}

"use client";

import { Suspense, useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { useStore } from "@/store/store";
import Experience from "@/canvas/Experience";

export default function Scene({ onSceneReady }) {
  const setMobile = useStore((s) => s.setMobile);
  const [dpr, setDpr] = useState(2);
  useEffect(() => {
    const check = () => {
      const mobile = typeof window !== "undefined" && window.innerWidth < 768;
      setMobile(mobile);
      setDpr(mobile ? 1 : 2);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [setMobile]);
  return (
    <Canvas
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
      }}
      camera={{ position: [0, 0, 10], fov: 50 }}
      dpr={[1, 2]}
      onCreated={({ gl }) => gl.setClearColor("#050508", 1)}
      frameloop="always"
    >
      <Suspense fallback={null}>
        <Experience onSceneReady={onSceneReady} />
      </Suspense>
    </Canvas>
  );
}

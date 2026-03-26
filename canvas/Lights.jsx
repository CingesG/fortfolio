"use client";

import { Environment } from "@react-three/drei";

export default function Lights() {
  return (
    <>
      {/* soft ambient from above for overall fill */}
      <hemisphereLight
        skyColor="#cfeeff"
        groundColor="#111214"
        intensity={0.35}
      />
      <directionalLight
        position={[-5, 10, -5]}
        intensity={0.4}
        color="#4080ff"
      />
      <ambientLight intensity={0.12} />
      {/* warm rim light from below to give contact card a warm edge */}
      <pointLight
        position={[0, -3, 2]}
        intensity={0.5}
        color="#ffb07a"
        distance={10}
      />
      <pointLight
        position={[0, 0, -5]}
        intensity={0.6}
        color="#80a0ff"
        distance={30}
      />
      <Environment preset="night" background={false} />
    </>
  );
}

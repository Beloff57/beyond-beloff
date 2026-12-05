
"use client";

import { Suspense, useEffect, useRef } from "react";

import {
  Canvas,
  useFrame,
  useLoader,
} from "@react-three/fiber";

import {
  LinearFilter,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
  TextureLoader,
  type Group,
} from "three";

import type { MoonMotion } from "./MoonScene";

type MoonCanvasProps = {
  motion: MoonMotion;
  active: boolean;
};

// ========================================
// MOON MODEL
// ========================================

function MoonModel({ motion }: { motion: MoonMotion }) {
  const moonRef = useRef<Group | null>(null);

  const [colorTexture, elevationTexture] = useLoader(
    TextureLoader,
    [
      "/textures/moon_lroc_2k.jpg",
      "/textures/moon_elevation.jpg",
    ]
  );

  // Configure textures once after loading
  useEffect(() => {
    // Lunar color map
    colorTexture.colorSpace = SRGBColorSpace;
    colorTexture.anisotropy = 8;
    colorTexture.minFilter = LinearMipmapLinearFilter;
    colorTexture.magFilter = LinearFilter;

    // Lunar elevation data
    elevationTexture.anisotropy = 8;
    elevationTexture.minFilter = LinearMipmapLinearFilter;
    elevationTexture.magFilter = LinearFilter;

    colorTexture.needsUpdate = true;
    elevationTexture.needsUpdate = true;
  }, [colorTexture, elevationTexture]);

  // ========================================
  // LUNAR ANIMATION
  // ========================================

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 1 / 30);

    if (!moonRef.current) return;

    const current = motion.current;

    // Position and scale controlled by GSAP
    moonRef.current.position.set(
      current.x,
      current.y,
      current.z
    );

    moonRef.current.scale.setScalar(current.scale);

    // Independent lunar rotation
    moonRef.current.rotation.y += safeDelta * 0.004;
  });

  return (
    <>
      {/* =================================
          LUNAR LIGHTING
      ================================= */}

      {/* Very subtle ambient fill */}
      <ambientLight intensity={0.14} />

      {/* Main sunlight */}
      <directionalLight
        position={[-4, 3, 5]}
        intensity={2.7}
        color="#fff3df"
      />

      {/* Cold rim light from behind */}
      <directionalLight
        position={[4, -1, -5]}
        intensity={0.8}
        color="#a6c5e1"
      />

      {/* Subtle reflected fill */}
      <pointLight
        position={[3, -1, -3]}
        intensity={0.15}
        color="#9babc0"
      />

      {/* =================================
          MOON
      ================================= */}

      <group
        ref={moonRef}
        position={[3.8, 0.15, -1.7]}
        scale={2.2}
        rotation={[0.05, -0.45, -0.08]}
      >
        <mesh>
          <sphereGeometry args={[1, 192, 192]} />

          <meshStandardMaterial
            map={colorTexture}

            // Actual surface relief
            bumpMap={elevationTexture}
            bumpScale={0.055}

            // Subtle geometric displacement
            displacementMap={elevationTexture}
            displacementScale={0.012}
            displacementBias={-0.006}

            color="#dedbd5"
            roughness={0.96}
            metalness={0}
          />
        </mesh>
      </group>
    </>
  );
}

// ========================================
// MAIN CANVAS
// ========================================

export default function MoonCanvas({
  motion,
  active,
}: MoonCanvasProps) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      camera={{
        position: [0, 0, 10.5],
        fov: 42,
        near: 0.1,
        far: 100,
      }}
      dpr={[1, 1.4]}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      }}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
      }}
    >
      <Suspense fallback={null}>
        <MoonModel motion={motion} />
      </Suspense>
    </Canvas>
  );
}

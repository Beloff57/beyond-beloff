
"use client";

import { Suspense, useMemo, useRef } from "react";

import {
  Canvas,
  useFrame,
  useLoader,
  useThree,
} from "@react-three/fiber";

import {
  AdditiveBlending,
  BackSide,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  RingGeometry,
  SRGBColorSpace,
  TextureLoader,
  type Group,
  type Texture,
} from "three";

import type { DestinationsMotion } from "./DestinationsScene";

type DestinationsCanvasProps = {
  motion: DestinationsMotion;
  active: boolean;
};

// ========================================
// CAMERA CONTROLLER
// ========================================

function DestinationCamera({
  motion,
}: {
  motion: DestinationsMotion;
}) {
  const camera = useThree((state) => state.camera);

  useFrame(() => {
    const x = motion.current.cameraX;

    camera.position.set(x, 0, 12.5);
    camera.lookAt(x, 0, 0);
  });

  return null;
}

// ========================================
// PLANET COMPONENT
// ========================================

type PlanetProps = {
  map: Texture;
  x: number;
  radius: number;
  rotationSpeed: number;
  atmosphereColor: string;
  y?: number;
};

function Planet({
  map,
  x,
  radius,
  rotationSpeed,
  atmosphereColor,
  y = 0,
}: PlanetProps) {
  const group = useRef<Group | null>(null);

  useFrame((_, delta) => {
    if (!group.current) return;

    const safeDelta = Math.min(delta, 1 / 30);

    group.current.rotation.y += safeDelta * rotationSpeed;
  });

  return (
    <group ref={group} position={[x, y, 0]}>
      {/* Planet surface */}
      <mesh>
        <sphereGeometry args={[radius, 128, 128]} />

        <meshStandardMaterial
          map={map}
          roughness={0.95}
          metalness={0}
        />
      </mesh>

      {/* Atmospheric glow */}
      <mesh scale={1.045}>
        <sphereGeometry args={[radius, 96, 96]} />

        <meshBasicMaterial
          color={atmosphereColor}
          transparent
          opacity={0.13}
          side={BackSide}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ========================================
// SATURN RING GEOMETRY
// ========================================

function createSaturnRingGeometry() {
  const innerRadius = 2.12;
  const outerRadius = 3.05;

  const geometry = new RingGeometry(
    innerRadius,
    outerRadius,
    512,
    1
  );

  const positions = geometry.getAttribute("position");
  const uvs = geometry.getAttribute("uv");

  // The Saturn ring texture is a radial strip:
  // U = distance from inner to outer ring edge.
  // V = constant because the texture's height
  // represents the same radial profile.

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);

    const radius = Math.sqrt(x * x + y * y);

    const radialU =
      (radius - innerRadius) /
      (outerRadius - innerRadius);

    uvs.setXY(i, radialU, 0.5);
  }

  uvs.needsUpdate = true;

  return geometry;
}

// ========================================
// SATURN
// ========================================

function Saturn({
  map,
  ringTexture,
}: {
  map: Texture;
  ringTexture: Texture;
}) {
  const group = useRef<Group | null>(null);

  const ringGeometry = useMemo(
    () => createSaturnRingGeometry(),
    []
  );

  useFrame((_, delta) => {
    if (!group.current) return;

    group.current.rotation.y += Math.min(delta, 1 / 30) * 0.012;
  });

  return (
    <group
      ref={group}
      position={[17.2, 0, 0]}
      rotation={[0.05, -0.3, 0.02]}
    >
      {/* Saturn body */}
      <mesh>
        <sphereGeometry args={[1.7, 128, 128]} />

        <meshStandardMaterial
          map={map}
          roughness={0.95}
          metalness={0}
        />
      </mesh>

      {/* Saturn rings */}
      <mesh
        geometry={ringGeometry}
        rotation={[1.08, 0, -0.12]}
        renderOrder={2}
      >
        <meshStandardMaterial
          map={ringTexture}
          transparent
          opacity={0.96}
          side={DoubleSide}
          depthWrite={false}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* Atmosphere */}
      <mesh scale={1.05}>
        <sphereGeometry args={[1.7, 96, 96]} />

        <meshBasicMaterial
          color="#e1c99b"
          transparent
          opacity={0.1}
          side={BackSide}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ========================================
// PLANET SYSTEM
// ========================================

function PlanetSystem() {
  const [
    marsTexture,
    jupiterTexture,
    saturnTexture,
    neptuneTexture,
    saturnRingTexture,
  ] = useLoader(TextureLoader, [
    "/textures/2k_mars.jpg",
    "/textures/2k_jupiter.jpg",
    "/textures/2k_saturn.jpg",
    "/textures/2k_neptune.jpg",
    "/textures/2k_saturn_ring_alpha.png",
  ]);

  const planetTextures = [
    marsTexture,
    jupiterTexture,
    saturnTexture,
    neptuneTexture,
  ];

  planetTextures.forEach((texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
  });

  // Preserve RGB color and alpha transparency
  // from the original Saturn ring PNG.

  saturnRingTexture.colorSpace = SRGBColorSpace;
  saturnRingTexture.anisotropy = 8;
  saturnRingTexture.minFilter = LinearMipmapLinearFilter;
  saturnRingTexture.magFilter = LinearFilter;

  return (
    <>
      {/* Shared lighting */}
      <ambientLight intensity={0.42} />

      <directionalLight
        position={[-6, 5, 8]}
        intensity={2.5}
        color="#e3eeff"
      />

      <pointLight
        position={[3, -2, -4]}
        intensity={0.3}
        color="#4c83c5"
      />

      {/* 01 — MARS */}
      <Planet
        map={marsTexture}
        x={1.2}
        y={-0.05}
        radius={1.85}
        rotationSpeed={0.019}
        atmosphereColor="#e8774f"
      />

      {/* 02 — JUPITER */}
      <Planet
        map={jupiterTexture}
        x={9.2}
        y={0.1}
        radius={2.35}
        rotationSpeed={0.025}
        atmosphereColor="#e2bb8a"
      />

      {/* 03 — SATURN */}
      <Saturn
        map={saturnTexture}
        ringTexture={saturnRingTexture}
      />

      {/* 04 — NEPTUNE */}
      <Planet
        map={neptuneTexture}
        x={25.2}
        y={0.05}
        radius={1.9}
        rotationSpeed={0.018}
        atmosphereColor="#419aff"
      />
    </>
  );
}

// ========================================
// MAIN CANVAS
// ========================================

export default function DestinationsCanvas({
  motion,
  active,
}: DestinationsCanvasProps) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      camera={{
        position: [0, 0, 12.5],
        fov: 42,
        near: 0.1,
        far: 100,
      }}
      dpr={[1, 1.35]}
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
      <DestinationCamera motion={motion} />

      <Suspense fallback={null}>
        <PlanetSystem />
      </Suspense>
    </Canvas>
  );
}

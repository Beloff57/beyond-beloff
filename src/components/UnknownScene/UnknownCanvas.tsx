
"use client";

import { Suspense, useMemo, useRef } from "react";

import {
  Canvas,
  useFrame,
  useThree,
} from "@react-three/fiber";

import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  PointsMaterial,
  ShaderMaterial,
  type Points,
} from "three";

import type { UnknownMotion } from "./UnknownScene";

type UnknownCanvasProps = {
  motion: UnknownMotion;
  active: boolean;
};

// ========================================
// NEBULA SHADERS
// ========================================

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;

    gl_Position =
      projectionMatrix *
      modelViewMatrix *
      vec4(position, 1.0);
  }
`;

const fragmentShader = `
  varying vec2 vUv;

  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;

  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  float hash(vec2 p) {
    return fract(
      sin(dot(p, vec2(127.1, 311.7))) *
      43758.5453123
    );
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);

    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(
        hash(i),
        hash(i + vec2(1.0, 0.0)),
        u.x
      ),
      mix(
        hash(i + vec2(0.0, 1.0)),
        hash(i + vec2(1.0, 1.0)),
        u.x
      ),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;

    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);

      p *= 2.02;
      amplitude *= 0.5;
    }

    return value;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(2.4, 1.45);

    p += vec2(uSeed * 1.7, -uSeed * 0.9);

    float n = fbm(
      p * 2.1 +
      vec2(uTime * 0.012, -uTime * 0.008)
    );

    float fine = fbm(
      p * 5.4 +
      vec2(-uTime * 0.008, uTime * 0.011)
    );

    float density = smoothstep(
      0.37,
      0.78,
      n * 0.75 + fine * 0.28
    );

    float filaments = smoothstep(
      0.52,
      0.83,
      fbm(p * 9.0 + uSeed * 3.0)
    );

    float radial = 1.0 - smoothstep(
      0.20,
      1.08,
      length((vUv - 0.5) * vec2(1.35, 1.0))
    );

    float colorMix = smoothstep(0.30, 0.75, n);

    vec3 color = mix(
      uColorA,
      uColorB,
      colorMix
    );

    color = mix(
      color,
      uColorC,
      smoothstep(0.48, 0.82, fine) * 0.65
    );

    float alpha =
      (density * 0.85 + filaments * 0.18) *
      radial *
      uOpacity;

    alpha = clamp(alpha, 0.0, 0.85);

    gl_FragColor = vec4(
      color * alpha * 1.4,
      alpha
    );
  }
`;

// ========================================
// NEBULA LAYER
// ========================================

type NebulaLayerProps = {
  motion: UnknownMotion;
  position: [number, number, number];
  rotation: [number, number, number];
  seed: number;
  opacity: number;
  colors: [string, string, string];
};

function NebulaLayer({
  motion,
  position,
  rotation,
  seed,
  opacity,
  colors,
}: NebulaLayerProps) {
  const material = useMemo(() => {
    return new ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: seed },
        uOpacity: { value: opacity },

        uColorA: { value: new Color(colors[0]) },
        uColorB: { value: new Color(colors[1]) },
        uColorC: { value: new Color(colors[2]) },
      },

      vertexShader,
      fragmentShader,

      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
      toneMapped: false,
    });
  }, [seed, opacity, colors]);

  useFrame((state) => {
    material.uniforms.uTime.value =
      state.clock.elapsedTime;

    material.uniforms.uOpacity.value =
      motion.current.nebulaOpacity * opacity;
  });

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[34, 20]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

// ========================================
// STAR FIELD
// ========================================

function StarField() {
  const pointsRef = useRef<Points | null>(null);

  const geometry = useMemo(() => {
    const geo = new BufferGeometry();

    const count = 1800;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] =
        (Math.random() - 0.5) * 44;

      positions[i * 3 + 1] =
        (Math.random() - 0.5) * 26;

      positions[i * 3 + 2] =
        -24 + Math.random() * 40;
    }

    geo.setAttribute(
      "position",
      new Float32BufferAttribute(positions, 3)
    );

    return geo;
  }, []);

  const material = useMemo(() => {
    return new PointsMaterial({
      color: new Color("#c9dfff"),
      size: 0.045,
      transparent: true,
      opacity: 0.88,
      sizeAttenuation: true,
      depthWrite: false,
    });
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;

    pointsRef.current.rotation.z +=
      Math.min(delta, 1 / 30) * 0.0015;
  });

  return (
    <points
      ref={pointsRef}
      geometry={geometry}
      material={material}
    />
  );
}

// ========================================
// CAMERA CONTROLLER
// ========================================

function UnknownCamera({
  motion,
}: {
  motion: UnknownMotion;
}) {
  const camera = useThree((state) => state.camera);

  useFrame(() => {
    camera.position.set(
      0,
      motion.current.cameraY,
      motion.current.cameraZ
    );

    camera.lookAt(0, 0, -10);
  });

  return null;
}

// ========================================
// MAIN COSMIC ENVIRONMENT
// ========================================

function CosmicEnvironment({
  motion,
}: {
  motion: UnknownMotion;
}) {
  return (
    <>
      <ambientLight intensity={0.1} />

      <StarField />

      {/* Deep purple clouds */}
      <NebulaLayer
        motion={motion}
        position={[0, 0, -7]}
        rotation={[0, 0, 0]}
        seed={1.4}
        opacity={0.95}
        colors={["#11132c", "#53317e", "#d05b9e"]}
      />

      {/* Blue nebula layer */}
      <NebulaLayer
        motion={motion}
        position={[1.5, 0.7, -10]}
        rotation={[0, 0, 0.08]}
        seed={3.8}
        opacity={0.75}
        colors={["#071a35", "#145c91", "#83bce3"]}
      />

      {/* Magenta cosmic clouds */}
      <NebulaLayer
        motion={motion}
        position={[-1.4, -0.5, -13]}
        rotation={[0, 0, -0.12]}
        seed={6.2}
        opacity={0.55}
        colors={["#1b1031", "#784293", "#e79ac4"]}
      />
    </>
  );
}

// ========================================
// CANVAS
// ========================================

export default function UnknownCanvas({
  motion,
  active,
}: UnknownCanvasProps) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      camera={{
        position: [0, 0, 18],
        fov: 46,
        near: 0.1,
        far: 100,
      }}
      dpr={[1, 1.25]}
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
      <UnknownCamera motion={motion} />

      <Suspense fallback={null}>
        <CosmicEnvironment motion={motion} />
      </Suspense>
    </Canvas>
  );
}

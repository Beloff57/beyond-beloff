
"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";

import {
  Canvas,
  useFrame,
  useLoader,
  useThree,
} from "@react-three/fiber";

import {
  AdditiveBlending,
  BackSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  Vector3,
  type Group,
  type Mesh,
  type PerspectiveCamera,
} from "three";

import type { EarthCameraMotion } from "./EarthScene";

type EarthCanvasProps = {
  cameraMotion: EarthCameraMotion;
  active: boolean;
};

const normalScale = new Vector2(0.35, 0.35);

// ========================================
// NIGHT LIGHTS SHADER
// ========================================

const nightLightsVertexShader = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;

    vWorldNormal = normalize(
      mat3(modelMatrix) * normal
    );

    gl_Position =
      projectionMatrix *
      modelViewMatrix *
      vec4(position, 1.0);
  }
`;

const nightLightsFragmentShader = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  uniform sampler2D uNightMap;
  uniform vec3 uSunDirection;
  uniform float uIntensity;

  void main() {
    float daylight = dot(
      normalize(vWorldNormal),
      normalize(uSunDirection)
    );

    float nightMask =
      1.0 - smoothstep(-0.12, 0.18, daylight);

    vec3 nightSample = texture2D(
      uNightMap,
      vUv
    ).rgb;

    float luminance = dot(
      nightSample,
      vec3(0.299, 0.587, 0.114)
    );

    float cityLights = smoothstep(
      0.055,
      0.35,
      luminance
    );

    cityLights = pow(cityLights, 1.25);

    float intensity =
      cityLights *
      nightMask *
      uIntensity;

    vec3 cityColor = mix(
      vec3(1.0, 0.48, 0.22),
      vec3(1.0, 0.78, 0.48),
      clamp(luminance * 1.8, 0.0, 1.0)
    );

    gl_FragColor = vec4(
      cityColor * intensity * 1.4,
      intensity
    );
  }
`;

// ========================================
// CAMERA CONTROLLER
// ========================================

function CameraController({
  cameraMotion,
}: {
  cameraMotion: EarthCameraMotion;
}) {
  const camera = useThree(
    (state) => state.camera
  ) as PerspectiveCamera;

  useFrame(() => {
    const target = cameraMotion.current;

    camera.position.x = target.x;
    camera.position.z = target.z;

    if (camera.fov !== target.fov) {
      camera.fov = target.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

// ========================================
// EARTH MODEL
// ========================================

function EarthModel() {
  const planetGroup = useRef<Group | null>(null);
  const cloudsRef = useRef<Mesh | null>(null);

  const size = useThree((state) => state.size);

  const initialCameraZ =
    size.width <= 760 ? 7.2 : 4.1;

  const initialEarthX = useMemo(() => {
    const aspect =
      size.width / Math.max(size.height, 1);

    const visibleWidth =
      2 *
      initialCameraZ *
      Math.tan((36 * Math.PI) / 360) *
      aspect;

    return (
      size.width <= 760 ? 0.355 : 0.317
    ) * visibleWidth;
  }, [
    size.width,
    size.height,
    initialCameraZ,
  ]);

  const [
    surfaceTexture,
    cloudsTexture,
    normalTexture,
    nightLightsTexture,
  ] = useLoader(
    TextureLoader,
    [
      "/textures/earth_atmos_2048.jpg",
      "/textures/earth_clouds_2048.png",
      "/textures/earth_normal_2048.jpg",
      "/textures/earth_night_lights_2016.jpg",
    ]
  );

  // ========================================
  // TEXTURE CONFIGURATION
  // ========================================

  useEffect(() => {
    surfaceTexture.colorSpace = SRGBColorSpace;
    surfaceTexture.anisotropy = 8;

    cloudsTexture.colorSpace = SRGBColorSpace;
    cloudsTexture.anisotropy = 8;
    cloudsTexture.minFilter = LinearMipmapLinearFilter;
    cloudsTexture.magFilter = LinearFilter;
    cloudsTexture.generateMipmaps = true;
    cloudsTexture.needsUpdate = true;

    nightLightsTexture.colorSpace = SRGBColorSpace;
    nightLightsTexture.anisotropy = 8;
    nightLightsTexture.minFilter = LinearMipmapLinearFilter;
    nightLightsTexture.magFilter = LinearFilter;
    nightLightsTexture.needsUpdate = true;
  }, [
    surfaceTexture,
    cloudsTexture,
    nightLightsTexture,
  ]);

  // ========================================
  // NIGHT LIGHTS MATERIAL
  // ========================================

  const nightLightsMaterial = useMemo(() => {
    return new ShaderMaterial({
      uniforms: {
        uNightMap: {
          value: nightLightsTexture,
        },

        uSunDirection: {
          value: new Vector3(-4, 3, 2).normalize(),
        },

        uIntensity: {
          value: 1.5,
        },
      },

      vertexShader: nightLightsVertexShader,
      fragmentShader: nightLightsFragmentShader,

      transparent: true,
      depthWrite: false,
      depthTest: true,

      blending: AdditiveBlending,
      toneMapped: false,
    });
  }, [nightLightsTexture]);

  useEffect(() => {
    return () => {
      nightLightsMaterial.dispose();
    };
  }, [nightLightsMaterial]);

  // ========================================
  // EARTH ANIMATION
  // ========================================

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 1 / 30);

    if (planetGroup.current) {
      planetGroup.current.rotation.y +=
        safeDelta * 0.035;
    }

    if (cloudsRef.current) {
      cloudsRef.current.rotation.y +=
        safeDelta * 0.018;
    }
  });

  return (
    <>
      {/* EARTH LIGHTING */}

      <ambientLight intensity={0.18} />

      <directionalLight
        position={[-4, 3, 2]}
        intensity={2.5}
        color="#dceeff"
      />

      <pointLight
        position={[2, -1, -2]}
        intensity={0.12}
        color="#267fc4"
      />

      {/* EARTH ROTATION */}

      <group
        ref={planetGroup}
        position={[initialEarthX, 0, 0]}
        rotation={[0.08, -0.5, -0.12]}
      >
        {/* 01 — EARTH SURFACE */}

        <mesh>
          <sphereGeometry args={[1, 128, 128]} />

          <meshStandardMaterial
            map={surfaceTexture}
            normalMap={normalTexture}
            normalScale={normalScale}
            roughness={1}
            metalness={0}
          />
        </mesh>

        {/* 02 — NIGHT CITY LIGHTS */}

        <mesh
          scale={1.003}
          renderOrder={1}
        >
          <sphereGeometry args={[1, 128, 128]} />

          <primitive
            object={nightLightsMaterial}
            attach="material"
            dispose={null}
          />
        </mesh>

        {/* 03 — SOFT CLOUD LAYER */}

        <mesh
          ref={cloudsRef}
          scale={1.019}
          renderOrder={2}
        >
          <sphereGeometry args={[1, 160, 160]} />

          <meshStandardMaterial
            map={cloudsTexture}
            color="#f5f9ff"
            transparent
            opacity={0.74}
            depthWrite={false}
            roughness={1}
            metalness={0}
          />
        </mesh>

        {/* 04 — INNER ATMOSPHERE */}

        <mesh
          scale={1.055}
          renderOrder={3}
        >
          <sphereGeometry args={[1, 96, 96]} />

          <meshBasicMaterial
            color="#3e9eff"
            transparent
            opacity={0.16}
            side={BackSide}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* 05 — OUTER ATMOSPHERIC GLOW */}

        <mesh
          scale={1.08}
          renderOrder={4}
        >
          <sphereGeometry args={[1, 96, 96]} />

          <meshBasicMaterial
            color="#247fd0"
            transparent
            opacity={0.045}
            side={BackSide}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </>
  );
}

// ========================================
// MAIN CANVAS
// ========================================

export default function EarthCanvas({
  cameraMotion,
  active,
}: EarthCanvasProps) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      camera={{
        position: [0, 0, 4.1],
        fov: 36,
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
      <CameraController cameraMotion={cameraMotion} />

      <Suspense fallback={null}>
        <EarthModel />
      </Suspense>
    </Canvas>
  );
}

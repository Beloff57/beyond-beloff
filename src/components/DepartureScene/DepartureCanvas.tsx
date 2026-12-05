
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
} from "three";

import type { DepartureMotion } from "./DepartureScene";

const normalScale = new Vector2(0.3, 0.3);

type DepartureCanvasProps = {
  motion: DepartureMotion;
  active: boolean;
};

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
      cityColor * intensity,
      intensity
    );
  }
`;

// ========================================
// DEPARTURE WORLD
// ========================================

function DepartureWorld({
  motion,
}: {
  motion: DepartureMotion;
}) {
  const earthRef = useRef<Group | null>(null);
  const cloudsRef = useRef<Mesh | null>(null);

  const camera = useThree((state) => state.camera);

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
  value: new Vector3(-4, 3, -5).normalize(),
},
        uIntensity: {
          value: 1.65,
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

  // Release custom shader material when scene unmounts
  useEffect(() => {
    return () => {
      nightLightsMaterial.dispose();
    };
  }, [nightLightsMaterial]);

  // ========================================
  // EARTH AND CAMERA ANIMATION
  // ========================================

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 1 / 30);
    const current = motion.current;

    if (earthRef.current) {
      earthRef.current.position.set(
        0,
        current.earthY,
        current.earthZ
      );

      earthRef.current.scale.setScalar(
        current.earthScale
      );

      earthRef.current.rotation.y += safeDelta * 0.008;
    }

    // Camera movement controlled by GSAP
    camera.position.set(
      0,
      current.cameraY,
      current.cameraZ
    );

    camera.lookAt(0, 0, 0);

    // Independent cloud rotation
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += safeDelta * 0.012;
    }
  });

  return (
    <>
      {/* =================================
          EARTH LIGHTING
      ================================= */}

      <ambientLight intensity={0.16} />

      <directionalLight
  position={[-4, 3, -5]}
  intensity={2.6}
  color="#dceeff"
/>

      <pointLight
        position={[3, 0, -3]}
        intensity={0.35}
        color="#318ed0"
      />

      {/* =================================
          EARTH
      ================================= */}

      <group
        ref={earthRef}
        position={[0, -4.3, -1.4]}
        scale={5.4}
      >
        {/* Surface */}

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

        {/* =================================
            NIGHT CITY LIGHTS
        ================================= */}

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

        {/* =================================
            CLOUDS
        ================================= */}

        <mesh
          ref={cloudsRef}
          scale={1.012}
          renderOrder={2}
        >
          <sphereGeometry args={[1, 128, 128]} />

          <meshStandardMaterial
            color="#dceeff"
            alphaMap={cloudsTexture}
            transparent
            opacity={0.36}
            depthWrite={false}
            roughness={1}
          />
        </mesh>

        {/* =================================
            INNER ATMOSPHERE
        ================================= */}

        <mesh
          scale={1.045}
          renderOrder={3}
        >
          <sphereGeometry args={[1, 96, 96]} />

          <meshBasicMaterial
            color="#399ce7"
            transparent
            opacity={0.17}
            side={BackSide}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* =================================
            OUTER ATMOSPHERIC GLOW
        ================================= */}

        <mesh
          scale={1.085}
          renderOrder={4}
        >
          <sphereGeometry args={[1, 96, 96]} />

          <meshBasicMaterial
            color="#247fd0"
            transparent
            opacity={0.055}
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

export default function DepartureCanvas({
  motion,
  active,
}: DepartureCanvasProps) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      camera={{
        position: [0, 0, 10],
        fov: 42,
        near: 0.1,
        far: 100,
      }}
      dpr={[1, 1.5]}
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
        <DepartureWorld motion={motion} />
      </Suspense>
    </Canvas>
  );
}

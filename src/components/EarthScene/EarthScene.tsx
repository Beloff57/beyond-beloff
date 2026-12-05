"use client";

import dynamic from "next/dynamic";
import { useSceneVisibility } from "@/hooks/useSceneVisibility";

export type EarthCameraMotion = {
  current: {
    x: number;
    z: number;
    fov: number;
  };
};

type EarthCanvasProps = {
  cameraMotion: EarthCameraMotion;
  active: boolean;
};

const EarthCanvas = dynamic<EarthCanvasProps>(
  () => import("./EarthCanvas"),
  {
    ssr: false,
    loading: () => null,
  }
);

export default function EarthScene({
  cameraMotion,
}: {
  cameraMotion: EarthCameraMotion;
}) {
  const { ref, shouldMount, active } =
    useSceneVisibility<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={{ width: "100%", height: "100%" }}
    >
      {shouldMount && (
        <EarthCanvas
          cameraMotion={cameraMotion}
          active={active}
        />
      )}
    </div>
  );
}
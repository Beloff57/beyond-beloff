"use client";

import dynamic from "next/dynamic";
import { useSceneVisibility } from "@/hooks/useSceneVisibility";

export type UnknownMotion = {
  current: {
    cameraZ: number;
    cameraY: number;
    nebulaOpacity: number;
  };
};

type UnknownCanvasProps = {
  motion: UnknownMotion;
  active: boolean;
};

const UnknownCanvas = dynamic<UnknownCanvasProps>(
  () => import("./UnknownCanvas"),
  {
    ssr: false,
    loading: () => null,
  }
);

export default function UnknownScene({
  motion,
}: {
  motion: UnknownMotion;
}) {
  const { ref, shouldMount, active } =
    useSceneVisibility<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={{ width: "100%", height: "100%" }}
    >
      {shouldMount && (
        <UnknownCanvas
          motion={motion}
          active={active}
        />
      )}
    </div>
  );
}
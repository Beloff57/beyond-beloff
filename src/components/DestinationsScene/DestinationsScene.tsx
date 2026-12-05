"use client";

import dynamic from "next/dynamic";
import { useSceneVisibility } from "@/hooks/useSceneVisibility";

export type DestinationsMotion = {
  current: {
    cameraX: number;
  };
};

type DestinationsCanvasProps = {
  motion: DestinationsMotion;
  active: boolean;
};

const DestinationsCanvas = dynamic<DestinationsCanvasProps>(
  () => import("./DestinationsCanvas"),
  {
    ssr: false,
    loading: () => null,
  }
);

export default function DestinationsScene({
  motion,
}: {
  motion: DestinationsMotion;
}) {
  const { ref, shouldMount, active } =
    useSceneVisibility<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={{ width: "100%", height: "100%" }}
    >
      {shouldMount && (
        <DestinationsCanvas
          motion={motion}
          active={active}
        />
      )}
    </div>
  );
}
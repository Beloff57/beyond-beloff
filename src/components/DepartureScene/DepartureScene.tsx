"use client";

import dynamic from "next/dynamic";
import { useSceneVisibility } from "@/hooks/useSceneVisibility";

export type DepartureMotion = {
  current: {
    earthScale: number;
    earthY: number;
    earthZ: number;
    cameraY: number;
    cameraZ: number;
  };
};

type DepartureCanvasProps = {
  motion: DepartureMotion;
  active: boolean;
};

const DepartureCanvas = dynamic<DepartureCanvasProps>(
  () => import("./DepartureCanvas"),
  {
    ssr: false,
    loading: () => null,
  }
);

export default function DepartureScene({
  motion,
}: {
  motion: DepartureMotion;
}) {
  const { ref, shouldMount, active } =
    useSceneVisibility<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={{ width: "100%", height: "100%" }}
    >
      {shouldMount && (
        <DepartureCanvas
          motion={motion}
          active={active}
        />
      )}
    </div>
  );
}
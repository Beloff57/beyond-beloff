"use client";

import dynamic from "next/dynamic";
import { useSceneVisibility } from "@/hooks/useSceneVisibility";

export type MoonMotion = {
  current: {
    x: number;
    y: number;
    z: number;
    scale: number;
  };
};

type MoonCanvasProps = {
  motion: MoonMotion;
  active: boolean;
};

const MoonCanvas = dynamic<MoonCanvasProps>(
  () => import("./MoonCanvas"),
  {
    ssr: false,
    loading: () => null,
  }
);

export default function MoonScene({
  motion,
}: {
  motion: MoonMotion;
}) {
  const { ref, shouldMount, active } =
    useSceneVisibility<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={{ width: "100%", height: "100%" }}
    >
      {shouldMount && (
        <MoonCanvas
          motion={motion}
          active={active}
        />
      )}
    </div>
  );
}
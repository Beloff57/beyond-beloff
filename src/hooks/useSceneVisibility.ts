"use client";

import { useEffect, useRef, useState } from "react";

export function useSceneVisibility<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  // Canvas загружается только после первого приближения к экрану.
  const [shouldMount, setShouldMount] = useState(false);

  // Активная сцена продолжает рендериться.
  const [active, setActive] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    // Резервный вариант для браузеров без IntersectionObserver.
    if (!("IntersectionObserver" in window)) {
      setShouldMount(true);
      setActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isNearViewport = entry.isIntersecting;

        setActive(isNearViewport);

        if (isNearViewport) {
          setShouldMount(true);
        }
      },
      {
        root: null,
        rootMargin: "180px 0px",
        threshold: 0,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return {
    ref,
    shouldMount,
    active,
  };
}
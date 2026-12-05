
"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import styles from "./page.module.scss";

import EarthScene from "@/components/EarthScene/EarthScene";


import DepartureScene, {
  type DepartureMotion,
} from "@/components/DepartureScene/DepartureScene";

import MoonScene from "@/components/MoonScene/MoonScene";

import DestinationsScene from "@/components/DestinationsScene/DestinationsScene";

import UnknownScene from "@/components/UnknownScene/UnknownScene";


gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Home() {

  const [missionFormOpen, setMissionFormOpen] = useState(false);

const [missionFormPreview, setMissionFormPreview] = useState(false);

const handleMissionSubmit = (
  event: FormEvent<HTMLFormElement>
) => {
  event.preventDefault();
  setMissionFormPreview(true);
};
  const rootRef = useRef<HTMLElement | null>(null);

  // Shared camera values controlled by GSAP
  const cameraMotion = useRef({
  x: 0,
  z: 4.1,
  fov: 36,
});

const departureMotion = useRef({
  earthScale: 5.4,
  earthY: -4.3,
  earthZ: -1.4,
  cameraY: 0,
  cameraZ: 10,
});

const moonMotion = useRef({
  x: 3.8,
  y: 0.15,
  z: -1.7,
  scale: 2.2,
});

const destinationsMotion = useRef({
  cameraX: 0,
});

const unknownMotion = useRef({
  cameraZ: 18,
  cameraY: 0,
  nebulaOpacity: 0.8,
});

  useGSAP(
    () => {
      const root = rootRef.current;

      if (!root) return;

      const hero = root.querySelector<HTMLElement>(
        '[data-scene="hero"]'
      );

      const copy = root.querySelector<HTMLElement>(
        '[data-animate="copy"]'
      );

      const header = root.querySelector<HTMLElement>(
        '[data-animate="header"]'
      );

      const footer = root.querySelector<HTMLElement>(
        '[data-animate="footer"]'
      );

      const earthScene = root.querySelector<HTMLElement>(
        '[data-animate="earth"]'
      );

      const halo = root.querySelector<HTMLElement>(
        '[data-animate="halo"]'
      );

      const orbit = root.querySelector<HTMLElement>(
        '[data-animate="orbit"]'
      );

      const label = root.querySelector<HTMLElement>(
        '[data-animate="label"]'
      );

      const atmosphere = root.querySelector<HTMLElement>(
        '[data-animate="atmosphere"]'
      );

      const departure = root.querySelector<HTMLElement>(
  '[data-scene="departure"]'
);

const departureContent = root.querySelector<HTMLElement>(
  '[data-animate="departure-content"]'
);

const departureIndex = root.querySelector<HTMLElement>(
  '[data-animate="departure-index"]'
);

const departureHint = root.querySelector<HTMLElement>(
  '[data-animate="departure-hint"]'
);


const moonSection = root.querySelector<HTMLElement>(
  '[data-scene="moon"]'
);

const moonContent = root.querySelector<HTMLElement>(
  '[data-animate="moon-content"]'
);

const moonIndex = root.querySelector<HTMLElement>(
  '[data-animate="moon-index"]'
);

const moonHint = root.querySelector<HTMLElement>(
  '[data-animate="moon-hint"]'
);

const destinationsSection = root.querySelector<HTMLElement>(
  '[data-scene="destinations"]'
);

const destinationPanels = Array.from(
  root.querySelectorAll<HTMLElement>(
    "[data-planet-copy]"
  )
);

const destinationsIndex = root.querySelector<HTMLElement>(
  '[data-animate="destinations-index"]'
);

const destinationsHint = root.querySelector<HTMLElement>(
  '[data-animate="destinations-hint"]'
);

const destinationStops = Array.from(
  root.querySelectorAll<HTMLElement>(
    "[data-destination-stop]"
  )
);


const unknownSection = root.querySelector<HTMLElement>(
  '[data-scene="unknown"]'
);

const unknownContent = root.querySelector<HTMLElement>(
  '[data-animate="unknown-content"]'
);

const unknownIndex = root.querySelector<HTMLElement>(
  '[data-animate="unknown-index"]'
);

const unknownHint = root.querySelector<HTMLElement>(
  '[data-animate="unknown-hint"]'
);

      if (
        !hero ||
        !copy ||
        !header ||
        !footer ||
        !earthScene ||
        !halo ||
        !orbit ||
        !label ||
        !atmosphere
      ) {
        return;
      }

      // Respect reduced-motion preferences
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      // Move Earth towards the center of the screen
      const earthShift = () => {
        const viewportWidth = window.innerWidth;

        if (viewportWidth <= 760) {
          return -viewportWidth * 0.355;
        }

        const sceneWidth = Math.min(
          1050,
          Math.max(480, viewportWidth * 0.69)
        );

        return sceneWidth / 2 - viewportWidth * 0.59;
      };

      const getCameraStartZ = () => {
  return window.innerWidth <= 760 ? 7.2 : 4.1;
};

const getEarthCameraOffset = () => {
  const startZ = getCameraStartZ();

  const aspect = window.innerWidth / window.innerHeight;

  const visibleWidth =
    2 * startZ * Math.tan((36 * Math.PI) / 360) * aspect;

  return (window.innerWidth <= 760 ? 0.355 : 0.317) * visibleWidth;
};

cameraMotion.current.z = getCameraStartZ();

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: () =>
            `+=${Math.round(
              window.innerHeight *
                (window.innerWidth <= 760 ? 1.45 : 1.8)
            )}`,
          scrub: true,
          pin: hero,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // The title leaves the scene
      timeline.to(
        copy,
        {
          xPercent: -18,
          y: -25,
          autoAlpha: 0,
          duration: 0.3,
          ease: "none",
        },
        0
      );

      // Hide navigation
      timeline.to(
        header,
        {
          y: -18,
          autoAlpha: 0,
          duration: 0.2,
          ease: "none",
        },
        0
      );

      timeline.to(
        footer,
        {
          y: 18,
          autoAlpha: 0,
          duration: 0.2,
          ease: "none",
        },
        0
      );

      // Move Earth towards the center
      timeline.to(
        earthScene,
        {
          x: earthShift,
          duration: 0.9,
          ease: "none",
        },
        0.05
      );

      // Expand the 3D viewport beyond its original square boundaries
// Fly the actual 3D camera towards Earth
timeline.to(
  cameraMotion.current,
  {
    x: () => getEarthCameraOffset(),

    z: () =>
      window.innerWidth <= 760 ? 2.35 : 1.55,

    duration: 0.9,
    ease: "none",
  },
  0.08
);

      // Hide technical decorations
      timeline.to(
        label,
        {
          autoAlpha: 0,
          duration: 0.18,
          ease: "none",
        },
        0.16
      );

      timeline.to(
        [halo, orbit],
        {
          autoAlpha: 0,
          duration: 0.28,
          ease: "none",
        },
        0.38
      );

      // Atmospheric transition
      timeline.to(
        atmosphere,
        {
          autoAlpha: 0.72,
          duration: 0.28,
          ease: "none",
        },
        0.64
      );

      // ========================================
// SCENE 02 — THE DEPARTURE
// ========================================

if (
  departure &&
  departureContent &&
  departureIndex &&
  departureHint
) {
  const departureTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: departure,
      start: "top top",

      end: () =>
        `+=${Math.round(
          window.innerHeight * 1.7
        )}`,

      scrub: true,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  // Earth slowly recedes into space
  departureTimeline.to(
    departureMotion.current,
    {
      earthScale: () =>
        window.innerWidth <= 760 ? 3.3 : 3.1,

      earthY: () =>
        window.innerWidth <= 760 ? -6.6 : -6.2,

      cameraY: 0.15,

      cameraZ: () =>
        window.innerWidth <= 760 ? 12.6 : 12,

      duration: 1,
      ease: "none",
    },
    0
  );

  // Mission description leaves the screen
  departureTimeline.to(
    departureContent,
    {
      y: -45,
      autoAlpha: 0,
      duration: 0.45,
      ease: "none",
    },
    0.48
  );

  // Bottom instruction disappears
  departureTimeline.to(
    departureHint,
    {
      autoAlpha: 0,
      duration: 0.18,
      ease: "none",
    },
    0.18
  );

  // Scene index disappears
  departureTimeline.to(
    departureIndex,
    {
      autoAlpha: 0,
      duration: 0.25,
      ease: "none",
    },
    0.65
  );
}



// ========================================
// SCENE 03 — THE MOON
// ========================================

if (
  moonSection &&
  moonContent &&
  moonIndex &&
  moonHint
) {
  const moonTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: moonSection,
      start: "top top",

      end: () =>
        `+=${Math.round(
          window.innerHeight * 2.2
        )}`,

      scrub: true,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  // Phase 1 — Moon approaches from the right
  moonTimeline.to(
    moonMotion.current,
    {
      x: 0.7,
      y: 0,
      z: -0.8,
      scale: 4.2,
      duration: 0.5,
      ease: "none",
    },
    0
  );

  // Phase 2 — Close lunar flyby
  moonTimeline.to(
    moonMotion.current,
    {
      x: -3.6,
      y: 0.3,
      z: -2.2,
      scale: 5.8,
      duration: 0.5,
      ease: "none",
    },
    0.5
  );

  // Story text gradually disappears
  moonTimeline.to(
    moonContent,
    {
      x: -35,
      y: -25,
      autoAlpha: 0,
      duration: 0.3,
      ease: "none",
    },
    0.32
  );

  // Hide scene decorations
  moonTimeline.to(
    moonIndex,
    {
      autoAlpha: 0,
      duration: 0.2,
      ease: "none",
    },
    0.58
  );

  moonTimeline.to(
    moonHint,
    {
      autoAlpha: 0,
      duration: 0.18,
      ease: "none",
    },
    0.25
  );
}



// ========================================
// SCENE 04 — DESTINATIONS CAROUSEL
// ========================================

if (
  destinationsSection &&
  destinationPanels.length === 4 &&
  destinationStops.length === 4 &&
  destinationsIndex &&
  destinationsHint
) {
  // Reset initial camera position
  gsap.set(destinationsMotion.current, {
    cameraX: 0,
  });

  // Initial text panels
  gsap.set(destinationPanels, {
    autoAlpha: 0,
    y: 18,
  });

  gsap.set(destinationPanels[0], {
    autoAlpha: 1,
    y: 0,
  });

  // Initial carousel indicators
  gsap.set(destinationStops, {
    autoAlpha: 0.4,
    scale: 0.88,
  });

  gsap.set(destinationStops[0], {
    autoAlpha: 1,
    scale: 1.08,
  });

  const destinationTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: destinationsSection,
      start: "top top",

      end: () =>
        `+=${Math.round(
          window.innerHeight * 5.6
        )}`,

      scrub: true,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,

      // Four fixed planetary positions
      snap: {
        snapTo: [0, 1 / 3, 2 / 3, 1],
        duration: {
          min: 0.2,
          max: 0.65,
        },
        delay: 0.08,
        ease: "power1.inOut",
      },
    },
  });

  // ========================================
  // CAMERA MOVEMENT
  // ========================================

  destinationTimeline.to(
    destinationsMotion.current,
    {
      cameraX: 24,
      duration: 1,
      ease: "none",
    },
    0
  );

  // ========================================
  // MARS -> JUPITER
  // ========================================

  destinationTimeline.to(
    destinationPanels[0],
    {
      autoAlpha: 0,
      y: -16,
      duration: 0.08,
      ease: "none",
    },
    0.245
  );

  destinationTimeline.fromTo(
    destinationPanels[1],
    {
      autoAlpha: 0,
      y: 18,
    },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.09,
      ease: "none",
    },
    0.255
  );

  // Carousel indicator
  destinationTimeline.to(
    destinationStops[0],
    {
      autoAlpha: 0.4,
      scale: 0.88,
      duration: 0.08,
      ease: "none",
    },
    0.25
  );

  destinationTimeline.to(
    destinationStops[1],
    {
      autoAlpha: 1,
      scale: 1.08,
      duration: 0.08,
      ease: "none",
    },
    0.25
  );

  // ========================================
  // JUPITER -> SATURN
  // ========================================

  destinationTimeline.to(
    destinationPanels[1],
    {
      autoAlpha: 0,
      y: -16,
      duration: 0.08,
      ease: "none",
    },
    0.578
  );

  destinationTimeline.fromTo(
    destinationPanels[2],
    {
      autoAlpha: 0,
      y: 18,
    },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.09,
      ease: "none",
    },
    0.588
  );

  destinationTimeline.to(
    destinationStops[1],
    {
      autoAlpha: 0.4,
      scale: 0.88,
      duration: 0.08,
      ease: "none",
    },
    0.583
  );

  destinationTimeline.to(
    destinationStops[2],
    {
      autoAlpha: 1,
      scale: 1.08,
      duration: 0.08,
      ease: "none",
    },
    0.583
  );

  // ========================================
  // SATURN -> NEPTUNE
  // ========================================

  destinationTimeline.to(
    destinationPanels[2],
    {
      autoAlpha: 0,
      y: -16,
      duration: 0.08,
      ease: "none",
    },
    0.912
  );

  destinationTimeline.fromTo(
    destinationPanels[3],
    {
      autoAlpha: 0,
      y: 18,
    },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.09,
      ease: "none",
    },
    0.922
  );

  destinationTimeline.to(
    destinationStops[2],
    {
      autoAlpha: 0.4,
      scale: 0.88,
      duration: 0.08,
      ease: "none",
    },
    0.917
  );

  destinationTimeline.to(
    destinationStops[3],
    {
      autoAlpha: 1,
      scale: 1.08,
      duration: 0.08,
      ease: "none",
    },
    0.917
  );

  // ========================================
  // SCENE INTERFACE
  // ========================================

  destinationTimeline.to(
    destinationsHint,
    {
      autoAlpha: 0,
      duration: 0.12,
      ease: "none",
    },
    0.94
  );

  destinationTimeline.to(
    destinationsIndex,
    {
      autoAlpha: 0,
      duration: 0.12,
      ease: "none",
    },
    0.95
  );
}



// ========================================
// SCENE 05 — THE UNKNOWN
// ========================================

if (
  unknownSection &&
  unknownContent &&
  unknownIndex &&
  unknownHint
) {
  // Reset initial camera position
  gsap.set(unknownMotion.current, {
    cameraZ: 18,
    cameraY: 0,
    nebulaOpacity: 0.8,
  });

  const unknownTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: unknownSection,
      start: "top top",

      end: () =>
        `+=${Math.round(
          window.innerHeight * 2
        )}`,

      scrub: true,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  // Fly into the nebula
  unknownTimeline.to(
    unknownMotion.current,
    {
      cameraZ: 2.2,
      cameraY: 0.2,
      nebulaOpacity: 1,
      duration: 1,
      ease: "none",
    },
    0
  );

  // The text slowly disappears
  unknownTimeline.to(
    unknownContent,
    {
      x: -30,
      y: -35,
      autoAlpha: 0,
      duration: 0.28,
      ease: "none",
    },
    0.66
  );

  // Hide navigation
  unknownTimeline.to(
    unknownIndex,
    {
      autoAlpha: 0,
      duration: 0.16,
      ease: "none",
    },
    0.8
  );

  unknownTimeline.to(
    unknownHint,
    {
      autoAlpha: 0,
      duration: 0.16,
      ease: "none",
    },
    0.72
  );
}




    },
    { scope: rootRef }
  );

  return (
    <main ref={rootRef} className={styles.experience}>
      {/* SCENE 01 — THE BEGINNING */}
      <section className={styles.page} data-scene="hero">
        <div className={styles.starfield} aria-hidden="true" />

        {/* Full-screen 3D viewport */}
<div
  className={styles.earthCanvasViewport}
  aria-hidden="true"
>
  <EarthScene cameraMotion={cameraMotion} />
</div>

{/* Independent decorative elements */}
<div
  className={styles.earthScene}
  data-animate="earth"
  aria-hidden="true"
>
  <div
    className={styles.earthHalo}
    data-animate="halo"
  />

  <div
    className={styles.orbit}
    data-animate="orbit"
  />

  <div
    className={styles.earthLabel}
    data-animate="label"
  >
    <span>PLANETARY OBJECT / 001</span>
    <strong>EARTH</strong>
  </div>
</div>

        <div
          className={styles.atmosphereOverlay}
          data-animate="atmosphere"
          aria-hidden="true"
        />

        <header
          className={styles.header}
          data-animate="header"
        >
          <div className={styles.brand}>
            BEYOND<span>®</span>
          </div>

          <div className={styles.headerMeta}>
            <span>AN INDEPENDENT SPACE EXPERIENCE</span>
            <span>MISSION 001 / EARTH ORBIT</span>
          </div>

          <div className={styles.headerIndex}>01 — 06</div>
        </header>

        <section className={styles.hero}>
          <div
            className={styles.copy}
            data-animate="copy"
          >
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              A NEW PERSPECTIVE ON THE UNIVERSE
            </div>

            <h1>
              THE UNIVERSE
              <br />
              IS CLOSER
              <span>THAN YOU THINK.</span>
            </h1>

            <p className={styles.description}>
              Beyond Earth&apos;s horizon lies a universe waiting
              to be discovered. Your journey begins here.
            </p>

            <div className={styles.copyFoot}>
              <span>45° 01&apos; 13.7&quot; N</span>
              <span>MISSION STATUS: READY</span>
            </div>
          </div>
        </section>

        <footer
          className={styles.footer}
          data-animate="footer"
        >
          <span className={styles.footerNote}>
            A JOURNEY BEYOND THE KNOWN
          </span>

          <div className={styles.scrollCue}>
            <span>SCROLL TO EXPLORE</span>
            <span className={styles.scrollArrow}>↓</span>
          </div>

          <span className={styles.footerCount}>01 / 06</span>
        </footer>
      </section>

      
{/* SCENE 02 — THE DEPARTURE */}
<section
  className={styles.departure}
  data-scene="departure"
>
  {/* 3D Earth horizon */}
  <div
    className={styles.departureCanvasViewport}
    aria-hidden="true"
  >
    <DepartureScene motion={departureMotion} />
  </div>

  <div
    className={styles.departureStars}
    aria-hidden="true"
  />

  <div
    className={styles.departureShade}
    aria-hidden="true"
  />

  {/* Main content */}
  <div
    className={styles.departureContent}
    data-animate="departure-content"
  >
    <div className={styles.departureEyebrow}>
      <span className={styles.eyebrowDot} />
      PHASE 02 / THE DEPARTURE
    </div>

    <h2>
      LEAVING
      <br />
      <span>THE KNOWN.</span>
    </h2>

    <p>
      Earth is no longer the destination.
      It is the beginning.
    </p>

    <div className={styles.departureData}>
      <span>
        ALTITUDE <strong>400 KM</strong>
      </span>

      <span>
        STATUS <strong>ORBITAL TRANSFER</strong>
      </span>
    </div>
  </div>

  <div
    className={styles.departureIndex}
    data-animate="departure-index"
  >
    02 / 06
  </div>

  <div
    className={styles.departureHint}
    data-animate="departure-hint"
  >
    CONTINUE YOUR JOURNEY <span>↓</span>
  </div>
</section>



{/* SCENE 03 — THE MOON */}

<section
  className={styles.moonSection}
  data-scene="moon"
>
  {/* 3D Moon */}
  <div
    className={styles.moonCanvasViewport}
    aria-hidden="true"
  >
    <MoonScene motion={moonMotion} />
  </div>

  {/* Stars */}
  <div
    className={styles.moonStars}
    aria-hidden="true"
  />

  {/* Cinematic shading */}
  <div
    className={styles.moonShade}
    aria-hidden="true"
  />

  {/* Content */}
  <div
    className={styles.moonContent}
    data-animate="moon-content"
  >
    <div className={styles.moonEyebrow}>
      <span className={styles.eyebrowDot} />
      PHASE 03 / LUNAR ENCOUNTER
    </div>

    <h2 className={styles.moonTitle}>
      A WORLD OF
      <br />
      <span>SILENCE.</span>
    </h2>

    <p className={styles.moonDescription}>
      A landscape shaped by ancient impacts.
      Our first close encounter with another world.
    </p>

    <div className={styles.moonData}>
      <span>
        OBJECT <strong>002 / THE MOON</strong>
      </span>

      <span>
        MISSION <strong>LUNAR FLYBY</strong>
      </span>
    </div>
  </div>

  {/* Scene index */}
  <div
    className={styles.moonIndex}
    data-animate="moon-index"
  >
    03 / 06
  </div>

  {/* Scroll hint */}
  <div
    className={styles.moonHint}
    data-animate="moon-hint"
  >
    CONTINUE YOUR JOURNEY <span>↓</span>
  </div>
</section>



{/* SCENE 04 — DESTINATIONS */}

<section
  className={styles.destinationsSection}
  data-scene="destinations"
>
  {/* 3D PLANET SYSTEM */}
  <div
    className={styles.destinationsCanvasViewport}
    aria-hidden="true"
  >
    <DestinationsScene motion={destinationsMotion} />
  </div>

  {/* BACKGROUND */}
  <div
    className={styles.destinationsStars}
    aria-hidden="true"
  />

  <div
    className={styles.destinationsShade}
    aria-hidden="true"
  />

  {/* TOP INTERFACE */}
  <header className={styles.destinationsTop}>
    <span>BEYOND® / EXPEDITION LOG</span>
    <span>SOLAR SYSTEM / DESTINATIONS</span>
  </header>

  {/* PLANET INFORMATION */}
  <div className={styles.destinationsContent}>

    {/* MARS */}
    <article
      className={styles.destinationPanel}
      data-planet-copy="mars"
    >
      <div className={styles.destinationEyebrow}>
        <span className={styles.eyebrowDot} />
        DESTINATION 01 / INNER SOLAR SYSTEM
      </div>

      <h2 className={styles.destinationTitle}>
        MARS
      </h2>

      <div className={styles.destinationSubtitle}>
        THE RED PLANET
      </div>

      <p className={styles.destinationDescription}>
        A world of rust-colored deserts, ancient volcanoes
        and vast canyons. A new horizon for human exploration.
      </p>

      <div className={styles.destinationMeta}>
        <span>OBJECT / 004</span>
        <span>MISSION / SURFACE EXPLORATION</span>
      </div>
    </article>

    {/* JUPITER */}
    <article
      className={styles.destinationPanel}
      data-planet-copy="jupiter"
    >
      <div className={styles.destinationEyebrow}>
        <span className={styles.eyebrowDot} />
        DESTINATION 02 / GAS GIANT
      </div>

      <h2 className={styles.destinationTitle}>
        JUPITER
      </h2>

      <div className={styles.destinationSubtitle}>
        A WORLD WITHOUT HORIZONS
      </div>

      <p className={styles.destinationDescription}>
        An immense world of swirling atmospheric bands,
        colossal storms and extraordinary scale.
      </p>

      <div className={styles.destinationMeta}>
        <span>OBJECT / 005</span>
        <span>MISSION / GIANT EXPLORATION</span>
      </div>
    </article>

    {/* SATURN */}
    <article
      className={styles.destinationPanel}
      data-planet-copy="saturn"
    >
      <div className={styles.destinationEyebrow}>
        <span className={styles.eyebrowDot} />
        DESTINATION 03 / RINGED GIANT
      </div>

      <h2 className={styles.destinationTitle}>
        SATURN
      </h2>

      <div className={styles.destinationSubtitle}>
        RINGS OF WONDER
      </div>

      <p className={styles.destinationDescription}>
        A magnificent world surrounded by countless
        particles of ice and dust, suspended in orbit.
      </p>

      <div className={styles.destinationMeta}>
        <span>OBJECT / 006</span>
        <span>MISSION / RING EXPLORATION</span>
      </div>
    </article>

    {/* NEPTUNE */}
    <article
      className={styles.destinationPanel}
      data-planet-copy="neptune"
    >
      <div className={styles.destinationEyebrow}>
        <span className={styles.eyebrowDot} />
        DESTINATION 04 / OUTER SOLAR SYSTEM
      </div>

      <h2 className={styles.destinationTitle}>
        NEPTUNE
      </h2>

      <div className={styles.destinationSubtitle}>
        THE BLUE FRONTIER
      </div>

      <p className={styles.destinationDescription}>
        A distant blue giant, surrounded by an atmosphere
        of powerful winds and unexplored horizons.
      </p>

      <div className={styles.destinationMeta}>
        <span>OBJECT / 007</span>
        <span>MISSION / DEEP SPACE</span>
      </div>
    </article>

  </div>

  {/* SCENE INDEX */}
  <div
    className={styles.destinationsIndex}
    data-animate="destinations-index"
  >
    04 / 06
  </div>

  {/* SCROLL HINT */}
  <div
    className={styles.destinationsHint}
    data-animate="destinations-hint"
  >
    SCROLL TO EXPLORE <span>↓</span>
  </div>


{/* CAROUSEL PROGRESS */}
<div
  className={styles.destinationRail}
  aria-hidden="true"
>
  <span
    className={styles.destinationStop}
    data-destination-stop
  >
    <span className={styles.destinationDot} />
    <span>01 / MARS</span>
  </span>

  <span
    className={styles.destinationStop}
    data-destination-stop
  >
    <span className={styles.destinationDot} />
    <span>02 / JUPITER</span>
  </span>

  <span
    className={styles.destinationStop}
    data-destination-stop
  >
    <span className={styles.destinationDot} />
    <span>03 / SATURN</span>
  </span>

  <span
    className={styles.destinationStop}
    data-destination-stop
  >
    <span className={styles.destinationDot} />
    <span>04 / NEPTUNE</span>
  </span>
</div>

</section>




{/* SCENE 05 — THE UNKNOWN */}

<section
  className={styles.unknownSection}
  data-scene="unknown"
>
  {/* PROCEDURAL 3D NEBULA */}
  <div
    className={styles.unknownCanvasViewport}
    aria-hidden="true"
  >
    <UnknownScene motion={unknownMotion} />
  </div>

  {/* Cinematic overlay */}
  <div
    className={styles.unknownShade}
    aria-hidden="true"
  />

  {/* Main content */}
  <div
    className={styles.unknownContent}
    data-animate="unknown-content"
  >
    <div className={styles.unknownEyebrow}>
      <span className={styles.eyebrowDot} />
      PHASE 05 / BEYOND THE SOLAR SYSTEM
    </div>

    <h2 className={styles.unknownTitle}>
      THERE IS MORE
      <br />
      <span>BEYOND WHAT WE KNOW.</span>
    </h2>

    <p className={styles.unknownDescription}>
      Beyond the edges of our solar system,
      an infinite universe unfolds.
      Countless worlds. Endless possibilities.
    </p>

    <div className={styles.unknownData}>
      <span>
        REGION <strong>DEEP SPACE</strong>
      </span>

      <span>
        STATUS <strong>UNCHARTED</strong>
      </span>
    </div>
  </div>

  {/* Scene index */}
  <div
    className={styles.unknownIndex}
    data-animate="unknown-index"
  >
    05 / 06
  </div>

  {/* Scroll hint */}
  <div
    className={styles.unknownHint}
    data-animate="unknown-hint"
  >
    BEYOND THE KNOWN <span>↓</span>
  </div>
</section>



{/* ========================================
    SCENE 06 — YOUR JOURNEY
======================================== */}

<section
  className={styles.finalSection}
  data-scene="final"
  aria-labelledby="final-title"
  onPointerMove={(event) => {
    if (event.pointerType !== "mouse") return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const offsetX = (event.clientX - bounds.left) / bounds.width - 0.5;
    const offsetY = (event.clientY - bounds.top) / bounds.height - 0.5;

    event.currentTarget.style.setProperty(
      "--pointer-x",
      `${offsetX * 18}px`
    );
    event.currentTarget.style.setProperty(
      "--pointer-y",
      `${offsetY * 14}px`
    );
  }}
  onPointerLeave={(event) => {
    event.currentTarget.style.setProperty("--pointer-x", "0px");
    event.currentTarget.style.setProperty("--pointer-y", "0px");
  }}
>
  {/* Deep-space atmosphere */}
  <div className={styles.finalStars} aria-hidden="true" />
  <div className={styles.finalNebula} aria-hidden="true" />

  {/* A distant horizon — light and orbital geometry, not a solid planet */}
  <div className={styles.finalHorizon} aria-hidden="true">
    <div className={styles.finalHorizonGlow} />
    <div className={styles.finalHorizonArc} />

    {/* A small orbital probe follows the horizon track */}
    <svg
      className={styles.finalOrbitalRoute}
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        className={styles.finalOrbitalTrack}
        d="M 0 500 A 500 500 0 1 1 1000 500 A 500 500 0 1 1 0 500"
      />

      <g className={styles.finalOrbitalCraft}>
        <animateMotion
          dur="17s"
          begin="1.2s"
          repeatCount="indefinite"
          rotate="auto"
          path="M 0 500 A 500 500 0 1 1 1000 500 A 500 500 0 1 1 0 500"
        />

        <path
          className={styles.finalOrbitalTrail}
          d="M -4 0 L -19 0"
        />

        <circle
          className={styles.finalOrbitalPulse}
          cx="0"
          cy="0"
          r="6"
        />
        <circle
          className={styles.finalOrbitalPulseDelayed}
          cx="0"
          cy="0"
          r="6"
        />

        <path
          className={styles.finalOrbitalBody}
          d="M 0 -4.5 L 4.5 0 L 0 4.5 L -4.5 0 Z"
        />
        <circle
          className={styles.finalOrbitalCore}
          cx="0"
          cy="0"
          r="1.5"
        />
      </g>
    </svg>

    <div className={styles.finalHorizonBeacon}>
      <span className={styles.finalBeaconCore} />
      <span className={styles.finalBeaconLabel}>
        SIGNAL FOUND / SECTOR 001
      </span>
    </div>
  </div>

  {/* Header */}
  <header className={styles.finalHeader}>
    <div className={styles.finalBrand}>
      BEYOND<span>®</span>
    </div>

    <div className={styles.finalHeaderMeta}>
      <span>FINAL TRANSMISSION</span>
      <span>06 <b>/</b> 06</span>
    </div>
  </header>

  {/* Conversion-focused content */}
  <div className={styles.finalContent}>
    <div className={styles.finalEyebrow}>
      <span className={styles.eyebrowDot} />
      EXPEDITION LOG / THE NEXT HORIZON
    </div>

    <h2 className={styles.finalTitle} id="final-title">
      YOUR NEXT
      <br />
      <span>HORIZON AWAITS.</span>
    </h2>

    <p className={styles.finalDescription}>
      The edge of the known is only another beginning.
      Take the next step beyond it.
    </p>

    <button
      type="button"
      className={styles.finalCTA}
      onClick={() => {
        setMissionFormPreview(false);
        setMissionFormOpen(true);
      }}
    >
      <span>BEGIN YOUR JOURNEY</span>
      <span className={styles.finalCTAIcon} aria-hidden="true">↗</span>
    </button>

    <div className={styles.finalMeta}>
      <span>MISSION <strong>001 / BEYOND</strong></span>
      <span>STATUS <strong>READY TO BEGIN</strong></span>
    </div>
  </div>

  {/* Footer */}
  <footer className={styles.finalFooter}>
    <span>A JOURNEY BEYOND THE KNOWN</span>
    <span>BEYOND EARTH&apos;S HORIZON</span>
    <span>06 — 06</span>
  </footer>

  {/* Mission request dialog — existing working interaction */}
  {missionFormOpen && (
    <div
      className={styles.missionOverlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-form-title"
    >
      <div className={styles.missionDialog}>
        <button
          type="button"
          className={styles.missionClose}
          onClick={() => setMissionFormOpen(false)}
          aria-label="Close form"
        >
          ×
        </button>

        {!missionFormPreview ? (
          <>
            <div className={styles.missionEyebrow}>
              MISSION 001 / EARLY ACCESS
            </div>

            <h3 id="mission-form-title">
              YOUR JOURNEY
              <br />
              STARTS HERE.
            </h3>

            <p className={styles.missionDescription}>
              Leave your details to express interest
              in upcoming space exploration experiences.
            </p>

            <form
              className={styles.missionForm}
              onSubmit={handleMissionSubmit}
            >
              <label htmlFor="mission-name">
                YOUR NAME
              </label>

              <input
                id="mission-name"
                name="name"
                type="text"
                placeholder="Enter your name"
                autoComplete="name"
                required
              />

              <label htmlFor="mission-email">
                EMAIL ADDRESS
              </label>

              <input
                id="mission-email"
                name="email"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                required
              />

              <button
                type="submit"
                className={styles.missionSubmit}
              >
                SEND REQUEST <span>↗</span>
              </button>
            </form>
          </>
        ) : (
          <div className={styles.missionPreview}>
            <span>TRANSMISSION PREVIEW</span>

            <h3>
              READY FOR
              <br />
              THE NEXT STEP.
            </h3>

            <p>
              The form interface is working. This portfolio
              prototype does not transmit or store submissions
              yet. A delivery endpoint will be connected
              before production launch.
            </p>

            <button
              type="button"
              className={styles.missionSubmit}
              onClick={() => setMissionFormOpen(false)}
            >
              CLOSE
            </button>
          </div>
        )}
      </div>
    </div>
  )}
</section>


    </main>
  );
}

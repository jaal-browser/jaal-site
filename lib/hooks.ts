"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";

function watchReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True when the visitor asked their system for less motion. False on the server. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    watchReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

/** True while any part of the element is on screen. Demos use it to stop their timers off screen. */
export function useInView(ref: RefObject<HTMLElement | null>, threshold = 0.35): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const sightings = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    sightings.observe(element);
    return () => sightings.disconnect();
  }, [ref, threshold]);
  return inView;
}

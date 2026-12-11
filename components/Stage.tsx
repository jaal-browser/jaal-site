"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";

type Size = { width: number; height: number };

/**
 * Shows a drawing made at a fixed size, scaled down to the width it is given. Below `narrow.below`
 * pixels it switches to the narrow size and sets data-narrow, so the drawing can drop its sidebar
 * instead of shrinking until nobody can read it. kit.css keeps a stage with a narrow size no wider
 * than NARROW_GROW times that size up to 900px of window, so phones and tablets both get it.
 */
const NARROW_GROW = 1.15;

export function Stage({
  wide,
  narrow,
  className,
  children,
}: {
  wide: Size;
  narrow?: Size & { below: number };
  className?: string;
  children: ReactNode;
}) {
  const frameRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const fit = () => {
      const useNarrow = narrow !== undefined && frame.clientWidth < narrow.below;
      const size = useNarrow ? narrow : wide;
      const scale = Math.min(useNarrow ? NARROW_GROW : 1, frame.clientWidth / size.width);
      frame.style.setProperty("--scale", String(scale));
      frame.style.setProperty("--w", `${size.width}px`);
      frame.style.setProperty("--h", `${size.height}px`);
      frame.style.height = `${Math.round(size.height * scale)}px`;
      frame.toggleAttribute("data-narrow", useNarrow);
      frame.dataset.ready = "true";
    };
    const resizes = new ResizeObserver(fit);
    resizes.observe(frame);
    fit();
    return () => resizes.disconnect();
  }, [wide, narrow]);

  return (
    <div
      ref={frameRef}
      className={`stage ${className ?? ""}`}
      // Before the script measures, hold the space the drawing will take, so nothing jumps.
      style={
        {
          "--max": `${wide.width}px`,
          "--max-narrow": narrow ? `${narrow.width * NARROW_GROW}px` : undefined,
          "--ratio": `${wide.width} / ${wide.height}`,
          "--ratio-narrow": narrow ? `${narrow.width} / ${narrow.height}` : undefined,
        } as CSSProperties
      }
    >
      <div className="stage-inner">{children}</div>
    </div>
  );
}

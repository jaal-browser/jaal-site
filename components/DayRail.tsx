"use client";

import { useEffect, useRef, useState } from "react";
import { formatClock, watchDay, type Moment } from "@/lib/day";

/**
 * The bar at the bottom of the screen: the day as a line, with a mark for each section and a
 * playhead at the current time. It works like the timeline in jaal's Rewind, and it is the
 * page's navigation.
 */
export function DayRail() {
  const [moments, setMoments] = useState<Moment[]>([]);
  const [nearest, setNearest] = useState(0);
  const [shown, setShown] = useState(false);
  const clockRef = useRef<HTMLSpanElement>(null);
  const headRef = useRef<HTMLSpanElement>(null);

  useEffect(
    () =>
      watchDay((reading) => {
        setMoments((current) => (current.length === reading.moments.length ? current : reading.moments));
        setNearest(reading.nearest);
        // Out of the way on the first screen and on the last, where the page has its own form.
        setShown(reading.nearest > 0 && reading.nearest < reading.moments.length - 1);
        const first = reading.moments[0].minutes;
        const last = reading.moments[reading.moments.length - 1].minutes;
        // The clock and playhead change every frame while scrolling, so they skip React.
        if (clockRef.current) clockRef.current.textContent = formatClock(reading.minutes);
        if (headRef.current) headRef.current.style.left = `${((reading.minutes - first) / (last - first)) * 100}%`;
      }),
    [],
  );

  if (moments.length === 0) return null;
  const first = moments[0].minutes;
  const span = moments[moments.length - 1].minutes - first;

  return (
    <nav className="rail" data-shown={shown || undefined} aria-label="Sections of this page, by time of day" inert={!shown}>
      <span className="rail-clock" ref={clockRef} aria-hidden="true" />
      <span className="rail-track">
        <span className="rail-line" aria-hidden="true" />
        {moments.map((moment, index) => (
          <button
            key={moment.minutes}
            type="button"
            className="rail-mark"
            style={{ left: `${((moment.minutes - first) / span) * 100}%` }}
            aria-current={index === nearest ? "true" : undefined}
            onClick={() => moment.element.scrollIntoView({ behavior: "smooth", block: index === 0 ? "start" : "center" })}
          >
            <span className="rail-tip">
              {formatClock(moment.minutes)} · {moment.label}
            </span>
          </button>
        ))}
        <span className="rail-head" ref={headRef} aria-hidden="true" />
      </span>
      <a className="rail-join" href="#join">
        Join
      </a>
    </nav>
  );
}

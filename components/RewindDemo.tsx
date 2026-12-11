"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { formatClock } from "@/lib/day";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { Fav, SPACES, type FavName } from "./Kit";
import { Stage } from "./Stage";

// Rewind: the day as a line you can drag. Each block is a stretch of work, tinted by its space.
// Dragging the playhead shows the page that was in front and the tabs that were open then.

type Stretch = {
  from: number;
  to: number;
  space: number;
  name: string;
  page: { fav: FavName; site: string; title: string; note: string };
  tabs: Array<[FavName, string]>;
};

const at = (hours: number, minutes: number) => hours * 60 + minutes;
const DAY_FROM = at(7, 30);
const DAY_TO = at(22, 30);

const STRETCHES: Stretch[] = [
  {
    from: at(8, 10),
    to: at(8, 50),
    space: 2,
    name: "Morning mail",
    page: { fav: "gmail", site: "mail.google.com", title: "Inbox (3)", note: "Open for 9 min." },
    tabs: [["gmail", "Inbox (3)"], ["nyt", "The Morning"], ["cal", "Tuesday · Calendar"]],
  },
  {
    from: at(9, 20),
    to: at(10, 50),
    space: 1,
    name: "Flaky login test",
    page: { fav: "gh", site: "github.com/tally/pull/214", title: "Fix flaky login test", note: "Read for 21 min. Opens at the review comments." },
    tabs: [["gh", "Fix flaky login test · PR #214"], ["so", "Playwright waits for navigation"], ["mdn", "AbortSignal.timeout()"], ["vercel", "tally · Deployments"], ["bun", "bun test · Docs"]],
  },
  {
    from: at(11, 10),
    to: at(12, 5),
    space: 0,
    name: "Problem set 6",
    page: { fav: "notion", site: "notion.so/cs3410/ps6", title: "Problem Set 6", note: "Edited for 34 min." },
    tabs: [["notion", "Problem Set 6"], ["wiki", "Page table · Wikipedia"], ["so", "Why are page tables multi-level?"]],
  },
  {
    from: at(12, 50),
    to: at(13, 25),
    space: 2,
    name: "Lisbon trip",
    page: { fav: "airbnb", site: "airbnb.com/rooms/alfama-loft", title: "Alfama loft with a terrace", note: "Open for 6 min. Opens at the photos." },
    tabs: [["airbnb", "Alfama loft · Airbnb"], ["google", "Flights to Lisbon"], ["maps", "Lisbon · Google Maps"], ["reddit", "Three days in Lisbon?"]],
  },
  {
    from: at(13, 45),
    to: at(15, 0),
    space: 1,
    name: "Deploying tally",
    page: { fav: "vercel", site: "vercel.com/tally/deployments", title: "tally · Deployments", note: "Open for 18 min." },
    tabs: [["vercel", "tally · Deployments"], ["gh", "tally · Actions"], ["cloudflare", "DNS · tally.app"]],
  },
  {
    from: at(15, 20),
    to: at(16, 25),
    space: 0,
    name: "TLBs and paging",
    page: { fav: "arxiv", site: "arxiv.org/abs/2212.04419", title: "A survey of TLB designs", note: "Read for 12 min. Opens where you stopped." },
    tabs: [
      ["arxiv", "A survey of TLB designs"],
      ["notion", "Lecture 14: Paging and TLBs"],
      ["so", "What is a TLB shootdown?"],
      ["google", "tlb reach formula"],
      ["wiki", "Translation lookaside buffer"],
      ["yt", "Page tables in 12 minutes"],
      ["spotify", "Deep focus"],
    ],
  },
  {
    from: at(17, 5),
    to: at(17, 40),
    space: 3,
    name: "Roadmap review",
    page: { fav: "linear", site: "linear.app/roadmap", title: "Q1 roadmap", note: "Open for 15 min." },
    tabs: [["linear", "Q1 roadmap"], ["figma", "Onboarding flows"]],
  },
  {
    from: at(19, 40),
    to: at(21, 0),
    space: 2,
    name: "Evening",
    page: { fav: "yt", site: "youtube.com", title: "How a pixel sky is drawn", note: "Watched 14 of 22 min." },
    tabs: [["yt", "How a pixel sky is drawn"], ["reddit", "r/browsers"], ["netflix", "Continue watching"], ["spotify", "Evening mix"]],
  },
  {
    from: at(21, 20),
    to: at(22, 10),
    space: 1,
    name: "One last fix",
    page: { fav: "gh", site: "github.com/tally/pull/215", title: "Retry the login test once", note: "Open for 8 min." },
    tabs: [["gh", "Retry the login test once · PR #215"], ["rust", "std::time · Rust"], ["bun", "bun test · Docs"]],
  },
];

const HOURS = [8, 10, 12, 14, 16, 18, 20, 22];
const START_AT = at(15, 40);
const WIDE = { width: 1080, height: 600 };
const NARROW = { width: 400, height: 600, below: 760 };

const place = (minutes: number) => `${((minutes - DAY_FROM) / (DAY_TO - DAY_FROM)) * 100}%`;

function stretchAt(minutes: number): number {
  const inside = STRETCHES.findIndex((stretch) => minutes >= stretch.from && minutes <= stretch.to);
  if (inside >= 0) return inside;
  // Between two stretches, show the one that ended last.
  let before = 0;
  STRETCHES.forEach((stretch, index) => {
    if (stretch.to < minutes) before = index;
  });
  return before;
}

export function RewindDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.4);
  const reduced = useReducedMotion();
  const [minutes, setMinutes] = useState(START_AT);
  const [touched, setTouched] = useState(false);
  const [restored, setRestored] = useState(false);

  const index = stretchAt(minutes);
  const stretch = STRETCHES[index];
  const space = SPACES[stretch.space];

  // The first time it scrolls into view, the playhead runs back from the evening to 3:40 PM.
  useEffect(() => {
    if (!inView || touched || reduced) return;
    const from = at(20, 30);
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const amount = Math.min(1, (now - started) / 1500);
      const eased = 1 - Math.pow(1 - amount, 3);
      setMinutes(Math.round(from + (START_AT - from) * eased));
      if (amount < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, touched, reduced]);

  useEffect(() => {
    if (!restored) return;
    const timer = setTimeout(() => setRestored(false), 2600);
    return () => clearTimeout(timer);
  }, [restored]);

  const seek = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const amount = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    setTouched(true);
    setRestored(false);
    setMinutes(Math.round(DAY_FROM + amount * (DAY_TO - DAY_FROM)));
  };
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (step === 0) return;
    event.preventDefault();
    setTouched(true);
    // Shift moves a whole stretch, as in the app.
    if (event.shiftKey) {
      const next = STRETCHES[Math.min(STRETCHES.length - 1, Math.max(0, index + step))];
      setMinutes(Math.round((next.from + next.to) / 2));
    } else {
      setMinutes((value) => Math.min(DAY_TO, Math.max(DAY_FROM, value + step * 10)));
    }
  };

  return (
    <div ref={rootRef} className="rw">
      <Stage wide={WIDE} narrow={NARROW}>
        <div className="j j-win rw-win">
          <div className="j-page">
            <div className="rw-tabs" aria-hidden="true">
              <span>History</span>
              <span>Archive</span>
              <span className="j-on">Rewind</span>
              <span>Later</span>
              <span>Downloads</span>
              <span className="rw-rec">
                Recording<i> on this device</i>
              </span>
            </div>

            <div className="rw-moment" key={index} style={{ "--sh": space.hue } as CSSProperties}>
              <div className="rw-shot" aria-hidden="true">
                <header>
                  <Fav site={stretch.page.fav} />
                  {stretch.page.site}
                </header>
                <h4>{stretch.page.title}</h4>
                {[100, 96, 72, 0, 98, 88, 94, 60].map((width, line) =>
                  width === 0 ? <br key={line} /> : <i key={line} className={line === 4 ? "rw-mark" : undefined} style={{ width: `${width}%` }} />,
                )}
              </div>
              <div className="rw-info">
                <p className="rw-time">{formatClock(minutes)}</p>
                <p className="rw-where">
                  Tuesday, Dec 1 · <i /> {space.name}
                </p>
                <p className="j-cap" style={{ marginTop: 8 }}>
                  {stretch.page.note}
                </p>
                <div className="rw-acts">
                  <button type="button" className="j-btn j-primary" onClick={() => setRestored(true)}>
                    {restored ? "Opened in a new folder" : `Restore ${stretch.tabs.length} tabs`}
                  </button>
                </div>
                <p className="rw-open">Open at this moment</p>
                <div aria-hidden="true">
                  {stretch.tabs.slice(0, 6).map(([fav, title], row) => (
                    <div key={title} className={`j-row ${row === 0 ? "j-on" : ""}`}>
                      <Fav site={fav} />
                      <span className="j-t">{title}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rw-line">
              <div className="rw-day" aria-hidden="true">
                <b>Tuesday, Dec 1</b>
                <span className="j-cap">9 h 10 min in 9 stretches</span>
                <span className="rw-key">
                  {SPACES.map((entry) => (
                    <span key={entry.name} style={{ "--sh": entry.hue } as CSSProperties}>
                      <i />
                      {entry.name}
                    </span>
                  ))}
                </span>
              </div>
              <div
                className="rw-track"
                role="slider"
                tabIndex={0}
                aria-label="Time of day"
                aria-valuemin={DAY_FROM}
                aria-valuemax={DAY_TO}
                aria-valuenow={minutes}
                aria-valuetext={`${formatClock(minutes)}, ${stretch.name}`}
                onKeyDown={onKey}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  seek(event);
                }}
                onPointerMove={(event) => {
                  if (event.currentTarget.hasPointerCapture(event.pointerId)) seek(event);
                }}
              >
                {STRETCHES.map((entry, block) => (
                  <span
                    key={entry.name}
                    className="rw-block"
                    data-on={block === index || undefined}
                    style={{ left: place(entry.from), width: `calc(${place(entry.to)} - ${place(entry.from)})`, "--sh": SPACES[entry.space].hue } as CSSProperties}
                  >
                    {entry.tabs.slice(0, 3).map(([fav]) => (
                      <Fav key={fav} site={fav} size={14} />
                    ))}
                  </span>
                ))}
                <span className="rw-head" style={{ left: place(minutes) }}>
                  <span>
                    <b>{formatClock(minutes)}</b>
                    {stretch.name}
                  </span>
                </span>
              </div>
              <div className="rw-hours" aria-hidden="true">
                {HOURS.map((hour) => (
                  <span key={hour} style={{ left: place(hour * 60) }}>
                    {formatClock(hour * 60).replace(":00", "")}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Stage>
    </div>
  );
}

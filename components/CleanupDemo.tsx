"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { Fav, Favorites, FolderIcon, Icon, SideFoot, SideTop, SpaceIcon, SPACES, type FavName } from "./Kit";
import { Stage } from "./Stage";

// Clean up as it works in jaal: it lives on Today's line. The line shows the work, then says
// what it did, and opens into the list of moves. "Ask first" shows the same list before anything moves.

type Home = "trip" | "cs" | "dev" | "archive";
type Tab = { id: string; fav: FavName; title: string; home?: Home };
const TABS: Tab[] = [
  { id: "pr", fav: "gh", title: "Fix flaky login test · PR #214", home: "dev" },
  { id: "flights", fav: "google", title: "Flights to Lisbon", home: "trip" },
  { id: "lecture", fav: "notion", title: "Lecture 14: Paging and TLBs", home: "cs" },
  { id: "lofi", fav: "yt", title: "Lo-fi beats to study to" },
  { id: "loft", fav: "airbnb", title: "Alfama loft · Airbnb", home: "trip" },
  { id: "deploys", fav: "vercel", title: "tally · Deployments", home: "dev" },
  { id: "survey", fav: "arxiv", title: "A survey of TLB designs", home: "cs" },
  { id: "map", fav: "maps", title: "Lisbon · Google Maps", home: "trip" },
  { id: "shootdown", fav: "so", title: "What is a TLB shootdown?", home: "cs" },
  { id: "inbox", fav: "gmail", title: "Inbox (3)" },
  { id: "flights2", fav: "google", title: "Flights to Lisbon", home: "archive" },
];
const MOVERS = TABS.filter((tab) => tab.home);
const FOLDERS: Array<{ home: Home; name: string }> = [
  { home: "trip", name: "Trip to Lisbon" },
  { home: "cs", name: "CS 3410" },
];
const DEV = SPACES[1];
const PLACES: Array<{ home: Home; name: string }> = [...FOLDERS, { home: "dev", name: "Dev space" }, { home: "archive", name: "Archived, a second copy" }];
const SIDEBAR = { width: 300, height: 652 };

type Phase = "idle" | "sweep" | "done" | "review";

/** Which row each tab and folder sits on, given the tabs that moved. */
function layout(moved: (tab: Tab) => boolean) {
  const rows = new Map<string, number>();
  let row = 0;
  for (const folder of FOLDERS) {
    const kids = TABS.filter((tab) => tab.home === folder.home && moved(tab));
    if (kids.length === 0) continue;
    rows.set(`folder-${folder.home}`, row);
    row += 1;
    for (const tab of kids) {
      rows.set(tab.id, row);
      row += 1;
    }
  }
  for (const tab of TABS) {
    if (moved(tab)) continue;
    rows.set(tab.id, row);
    row += 1;
  }
  return rows;
}

function count(tabs: Tab[]) {
  const archived = tabs.filter((tab) => tab.home === "archive").length;
  return { moved: tabs.length - archived, archived };
}

export function CleanupDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.5);
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [open, setOpen] = useState(false);
  const [askFirst, setAskFirst] = useState(false);
  // Tabs the visitor put back, or unticked before the clean-up ran.
  const [kept, setKept] = useState<ReadonlySet<string>>(new Set());
  const [touched, setTouched] = useState(false);

  const applied = phase === "sweep" || phase === "done";
  const chosen = MOVERS.filter((tab) => !kept.has(tab.id));
  const moved = (tab: Tab) => applied && tab.home !== undefined && !kept.has(tab.id);
  const rows = layout(moved);
  const totals = count(chosen);
  const devCount = chosen.filter((tab) => tab.home === "dev").length;

  const start = () => {
    if (askFirst) {
      setPhase("review");
      setOpen(true);
    } else {
      setPhase("sweep");
    }
  };
  const reset = () => {
    setPhase("idle");
    setOpen(false);
    setKept(new Set());
  };

  // People who don't press the button still see it happen, once.
  useEffect(() => {
    if (!inView || touched || phase !== "idle") return;
    const timer = setTimeout(() => setPhase("sweep"), 1400);
    return () => clearTimeout(timer);
  }, [inView, touched, phase]);

  // The broom sweeps while the rows travel, and stops when the line says what it did.
  useEffect(() => {
    if (phase !== "sweep") return;
    const timer = setTimeout(() => setPhase("done"), reduced ? 0 : 1150);
    return () => clearTimeout(timer);
  }, [phase, reduced]);

  const toggle = (id: string) => {
    const next = new Set(kept);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    // Putting the last tab back is the same as Undo.
    if (phase === "done" && next.size === MOVERS.length) reset();
    else setKept(next);
  };

  const summary =
    phase === "review"
      ? `Move ${totals.moved}${totals.archived ? `, archive ${totals.archived}` : ""}`
      : `Moved ${totals.moved}${totals.archived ? `, archived ${totals.archived}` : ""}`;
  const listed = phase === "review" ? MOVERS : chosen;

  return (
    <div ref={rootRef} className="cu" onPointerDown={() => setTouched(true)} onKeyDown={() => setTouched(true)}>
      <Stage wide={SIDEBAR}>
        <div className="j j-win cu-win">
          <div className="j-side">
            <div aria-hidden="true">
              <SideTop />
              <div className="j-url">
                <span className="j-t">
                  <b>github.com</b>/tally/pull/214
                </span>
              </div>
              <Favorites count={3} />
            </div>
            <div className="j-divider cu-line">
              {phase === "done" ? (
                <button type="button" className="cu-res" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
                  {summary}
                  <Icon name="chevd" />
                </button>
              ) : phase === "review" ? (
                <span className="cu-res">{summary}</span>
              ) : (
                <span>Today</span>
              )}
              <hr />
              {phase === "done" ? (
                <button type="button" className="cu-undo" onClick={reset}>
                  Undo
                </button>
              ) : phase === "review" ? null : (
                <>
                  <button
                    type="button"
                    className="cu-go"
                    data-hint={phase === "idle" && !touched ? "" : undefined}
                    data-sweep={phase === "sweep" ? "" : undefined}
                    aria-busy={phase === "sweep"}
                    onClick={() => (phase === "idle" ? start() : undefined)}
                  >
                    <Icon name="broom" />
                    {phase === "sweep" ? "Cleaning up" : "Clean up"}
                  </button>
                  {phase === "idle" ? (
                    <span className="j-act" aria-hidden="true">
                      <Icon name="trash" />
                      Clear
                    </span>
                  ) : null}
                </>
              )}
            </div>
            <div className="cu-body">
              <div className="j-fold cu-fold" data-on={open || undefined} inert={!open}>
                <div>
                  <div className="cu-moves">
                    {PLACES.map((place) => {
                      const tabs = listed.filter((tab) => tab.home === place.home);
                      if (tabs.length === 0) return null;
                      return (
                        <div key={place.home} role="group" aria-label={place.name}>
                          <p className="cu-place" aria-hidden="true">
                            {place.home === "dev" ? <SpaceIcon space={DEV} size={12} /> : place.home === "archive" ? <Icon name="library" /> : <FolderIcon />}
                            {place.name}
                          </p>
                          {tabs.map((tab) =>
                            phase === "review" ? (
                              <label key={tab.id} className="cu-move" data-off={kept.has(tab.id) || undefined}>
                                <Fav site={tab.fav} />
                                <span className="j-t">{tab.title}</span>
                                <input type="checkbox" className="sr-only" checked={!kept.has(tab.id)} onChange={() => toggle(tab.id)} />
                                <span className="cu-tick" aria-hidden="true">
                                  <Icon name="check" />
                                </span>
                              </label>
                            ) : (
                              <div key={tab.id} className="cu-move">
                                <Fav site={tab.fav} />
                                <span className="j-t">{tab.title}</span>
                                <button type="button" className="cu-back" onClick={() => toggle(tab.id)} aria-label={`Put back ${tab.title}`}>
                                  Put back
                                </button>
                              </div>
                            ),
                          )}
                        </div>
                      );
                    })}
                    {phase === "review" ? (
                      <div className="cu-end">
                        <span className="j-grow" />
                        <button type="button" className="j-btn j-ghost" onClick={reset}>
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="j-btn j-primary"
                          disabled={chosen.length === 0}
                          onClick={() => {
                            setOpen(false);
                            setPhase("sweep");
                          }}
                        >
                          Clean up
                        </button>
                      </div>
                    ) : (
                      <button type="button" className="cu-end cu-ask" role="switch" aria-checked={askFirst} onClick={() => setAskFirst((value) => !value)}>
                        <span className="j-t">Ask first next time</span>
                        <span className="sw" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="cu-list" style={{ height: TABS.length * 36 }} aria-hidden="true">
                {FOLDERS.map((folder) => {
                  const kids = TABS.filter((tab) => tab.home === folder.home && moved(tab)).length;
                  return (
                    <div
                      key={folder.home}
                      className="j-row cu-folder"
                      data-on={kids > 0 || undefined}
                      style={{ "--y": rows.get(`folder-${folder.home}`) ?? 0, "--d": kids > 0 ? "260ms" : "0ms" } as CSSProperties}
                    >
                      <FolderIcon open />
                      <span className="j-t">{folder.name}</span>
                      <span className="j-n">{kids || ""}</span>
                    </div>
                  );
                })}
                {TABS.map((tab, index) => {
                  const away = moved(tab) && (tab.home === "dev" || tab.home === "archive") ? tab.home : undefined;
                  return (
                    <div
                      key={tab.id}
                      className="j-row"
                      data-kid={moved(tab) && !away ? "" : undefined}
                      data-gone={away}
                      style={{ "--y": away ? index : rows.get(tab.id), "--d": applied ? `${index * 34}ms` : "0ms" } as CSSProperties}
                    >
                      <Fav site={tab.fav} />
                      <span className="j-t">{tab.title}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div aria-hidden="true">
              <SideFoot badge={applied && devCount > 0 ? { space: 1, text: `+${devCount}` } : undefined} />
            </div>
          </div>
        </div>
      </Stage>
      <p className="sr-only" role="status">
        {phase === "idle"
          ? "Eleven unsorted tabs in Today."
          : phase === "review"
            ? `Clean up would move ${totals.moved} tabs and archive ${totals.archived}. Nothing has moved yet.`
            : `Clean up moved ${totals.moved} tabs into folders and the Dev space, and archived ${totals.archived} second copy.`}
      </p>
    </div>
  );
}

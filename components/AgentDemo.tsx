"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { AgentCursor, AgentGlow, Fav, Favorites, FolderIcon, Icon, SideFoot, SideTop, TabRow, UserCursor } from "./Kit";
import { Stage } from "./Stage";

// The hero: one agent run, start to finish. The visitor asks for a study room in the composer,
// a thread starts, the agent fills the form in its own tab, and the browser stops it at the
// button until someone approves. It loops, and every button in it works.

type Phase = "compose" | "start" | "date" | "time" | "length" | "room" | "name" | "ask" | "done" | "denied" | "mine";

const RUN: Phase[] = ["compose", "start", "date", "time", "length", "name", "room", "ask", "done"];
const HOLD: Record<Phase, number> = {
  compose: 900,
  start: 1000,
  date: 1150,
  time: 1150,
  length: 1050,
  room: 1050,
  name: 1100,
  ask: 4200,
  done: 3600,
  denied: 3000,
  mine: 4200,
};
const STEP: Record<Phase, string> = {
  compose: "",
  start: "Opening Study rooms",
  date: "Picking Thursday, Dec 10",
  time: "Picking 4:00 PM",
  length: "Setting two hours",
  room: "Choosing a room with a whiteboard",
  name: "Naming the reservation",
  ask: "Waiting for your OK to reserve",
  done: "Reserved. The site confirmed it.",
  denied: "Stopped. Nothing was sent.",
  mine: "Sol paused at step 6",
};
// The element the agent's cursor goes to in each phase (data-t in the form below).
const TARGET: Partial<Record<Phase, string>> = { date: "thu", time: "t4", length: "len", room: "r204", name: "name", ask: "go", mine: "go", denied: "go" };

const PROMPT = "Book a study room Thursday afternoon. Two hours, with a whiteboard.";
const DAYS: Array<[string, number]> = [
  ["Mon", 7],
  ["Tue", 8],
  ["Wed", 9],
  ["Thu", 10],
  ["Fri", 11],
];
const SLOTS: Array<[string, boolean]> = [
  ["1:00 PM", true],
  ["2:00 PM", false],
  ["3:00 PM", true],
  ["4:00 PM", false],
  ["5:00 PM", false],
  ["6:00 PM", false],
  ["7:00 PM", false],
  ["8:00 PM", true],
];

const WIDE = { width: 1200, height: 720 };
const NARROW = { width: 440, height: 680, below: 620 };

function Typed({ text, run, onDone }: { text: string; run: boolean; onDone: () => void }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!run) return;
    let typed = 0;
    setCount(0);
    const timer = setInterval(() => {
      typed += 1;
      setCount(typed);
      if (typed >= text.length) {
        clearInterval(timer);
        onDone();
      }
    }, 24);
    return () => clearInterval(timer);
    // onDone is a state setter's wrapper; restarting the typing for a new one would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, text]);
  return (
    <>
      {text.slice(0, count)}
      <i className="j-caret" />
    </>
  );
}

export function AgentDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const siteRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.25);
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("compose");
  const [typed, setTyped] = useState(false);
  const [paused, setPaused] = useState(false);
  // Over the approval card, the visitor is deciding: the demo stops approving for them.
  const [deciding, setDeciding] = useState(false);
  // In the ask phase: 1 while the stand-in cursor moves to Approve, 2 while it presses.
  const [auto, setAuto] = useState(0);
  const [cursor, setCursor] = useState({ x: 640, y: 150 });

  const running = inView && !paused && !reduced;
  // With motion off the demo holds one frame from the middle of the run.
  const shown: Phase = reduced ? "time" : phase;
  const order = RUN.indexOf(shown === "denied" || shown === "mine" ? "ask" : shown);
  const reached = (target: Phase) => order >= RUN.indexOf(target);
  const started = reached("start");
  const driving = started && shown !== "done" && shown !== "denied" && shown !== "mine";

  const go = (next: Phase) => {
    setAuto(0);
    setDeciding(false);
    if (next === "compose") setTyped(false);
    setPhase(next);
  };

  useEffect(() => {
    if (!running) return;
    if (phase === "compose" && !typed) return;
    if (phase === "ask") {
      if (deciding) return;
      const timers = [
        setTimeout(() => setAuto(1), 2400),
        setTimeout(() => setAuto(2), 3500),
        setTimeout(() => go("done"), 3800),
      ];
      return () => {
        timers.forEach(clearTimeout);
        setAuto(0);
      };
    }
    const next: Phase = phase === "mine" ? "ask" : phase === "denied" || phase === "done" ? "compose" : RUN[RUN.indexOf(phase) + 1];
    const timer = setTimeout(() => go(next), HOLD[phase]);
    return () => clearTimeout(timer);
  }, [phase, typed, running, deciding]);

  // Put the agent's cursor on this phase's target. Measured, so it is right at any scale and in the narrow layout.
  useLayoutEffect(() => {
    const site = siteRef.current;
    const key = TARGET[shown];
    if (!site) return;
    if (!key) {
      // Beside the page's heading, where nothing sits under the cursor's name tag.
      if (shown === "start") setCursor({ x: site.offsetWidth * 0.62, y: 104 });
      return;
    }
    const target = site.querySelector<HTMLElement>(`[data-t="${key}"]`);
    if (!target) return;
    const frame = site.getBoundingClientRect();
    const scale = frame.width / site.offsetWidth || 1;
    const box = target.getBoundingClientRect();
    setCursor({ x: (box.left - frame.left + box.width * 0.62) / scale, y: (box.top - frame.top + box.height * 0.58) / scale });
  }, [shown]);

  const status =
    shown === "ask" ? (
      <span className="j-dot" title="Needs you" />
    ) : shown === "done" ? (
      <Icon name="check" />
    ) : shown === "denied" ? (
      <Icon name="stop" />
    ) : shown === "mine" ? (
      <Icon name="hand" />
    ) : (
      <span className="j-spin" />
    );

  return (
    <figure ref={rootRef} className="ag">
      <figcaption className="sr-only">
        A demo of jaal. Someone types &quot;{PROMPT}&quot; into the address bar and presses Ctrl and Enter. A thread appears in
        the sidebar and the agent opens the library&apos;s booking page in its own tab. It picks Thursday, 4:00 PM, two hours
        and Room 204, and types a name. At the Reserve button the browser stops it and shows a card with the site, the account
        and the details, with three choices: Approve once, Take over and Deny. After approval the page confirms the room.
      </figcaption>
      <Stage wide={WIDE} narrow={NARROW}>
        <div className="j j-win ag-win" data-phase={shown} aria-hidden="true">
          <aside className="j-side">
            <SideTop />
            <div className="j-url">
              <span className="j-t">
                {started ? (
                  <>
                    <b>library.olin.edu</b>/rooms/reserve
                  </>
                ) : (
                  <>
                    <b>notion.so</b>/cs3410/lecture-14
                  </>
                )}
              </span>
            </div>
            <Favorites />
            {[
              ["Thesis", 6],
              ["Side project", 4],
              ["Reading", 12],
            ].map(([name, count]) => (
              <div key={name} className="j-row">
                <FolderIcon />
                <span className="j-t">{name}</span>
                <span className="j-n">{count}</span>
              </div>
            ))}
            <div className="j-divider">
              <hr />
              <span className="j-act">
                <Icon name="broom" />
                Clean up
              </span>
              <span className="j-act">
                <Icon name="trash" />
                Clear
              </span>
            </div>
            <div className="j-row j-quiet">
              <Icon name="plus" />
              <span className="j-t">New tab</span>
            </div>
            <div className="j-fold" data-on={started || undefined}>
              <div>
                <div className="j-row j-thread">
                  <span className="j-tg">
                    <Icon name="thread" />
                  </span>
                  <span className="j-t">Book a study room</span>
                  {status}
                </div>
                <div className="j-kids">
                  <div className="j-step" key={shown}>
                    {STEP[shown]}
                  </div>
                  <TabRow fav="olin" title="Reserve a room · Olin Library" on mark={driving ? "driving" : "held"} />
                  <TabRow fav="cal" title="Thursday · Calendar" tail="yours" />
                </div>
              </div>
            </div>
            <TabRow fav="notion" title="Lecture 14: Paging and TLBs" on={!started} />
            <div className="j-fold" data-on={!started || undefined}>
              <div>
                <TabRow fav="cal" title="Thursday · Calendar" />
              </div>
            </div>
            <TabRow fav="gh" title="Fix flaky login test · PR #214" />
            <TabRow fav="arxiv" title="A survey of TLB designs" />
            <TabRow fav="yt" title="Lo-fi beats to study to" />
            <span className="j-grow" />
            <SideFoot />
          </aside>

          <div className="ag-bar" data-on={started || undefined}>
            {shown === "mine" ? (
              <>
                <span className="j-tg ag-you">
                  <Icon name="hand" />
                </span>
                <b>You&apos;re driving</b>
                <span className="ag-now">{STEP.mine}</span>
                <span className="j-grow" />
                <button type="button" className="j-btn j-primary" tabIndex={-1} onClick={() => go("ask")}>
                  Give back
                </button>
              </>
            ) : (
              <>
                <span className={`j-tg ${shown === "done" ? "ag-ok" : ""}`}>
                  <Icon name={shown === "done" ? "check" : "thread"} />
                </span>
                <b>Book a study room</b>
                <span className="ag-now" key={shown}>
                  {STEP[shown]}
                  {driving ? <span className="j-cap">Step {Math.max(1, order)}</span> : null}
                </span>
                <span className="j-grow" />
                {driving ? (
                  <span className="ag-ctl">
                    <button type="button" className="ag-take" tabIndex={-1} onClick={() => go("mine")}>
                      <Icon name="hand" />
                      Take over
                    </button>
                    <i />
                    <button type="button" className="ag-stop" tabIndex={-1} onClick={() => go("denied")} aria-label="Stop">
                      <span className="ag-sq" />
                      <span className="ag-stoplabel">Stop</span>
                    </button>
                  </span>
                ) : null}
              </>
            )}
          </div>

          <div className="j-page ag-page" data-docked={started || undefined} data-driven={driving || undefined}>
            <AgentGlow />
            <div className="ag-doc">
              <h3>Lecture 14: Paging and TLBs</h3>
              <p>CS 3410 · notes</p>
              {[100, 94, 97, 62, 0, 100, 91, 96, 88, 40].map((width, index) =>
                width === 0 ? <br key={index} /> : <i key={index} style={{ width: `${width}%` }} />,
              )}
            </div>

            <div className="ag-site" ref={siteRef}>
              <div className="ag-head">
                <span className="ag-brand">
                  <Fav site="olin" size={24} />
                  Olin Library
                </span>
                <nav>
                  <span>Hours</span>
                  <span>Study rooms</span>
                  <span>Research help</span>
                </nav>
                <span className="ag-who">maya23</span>
              </div>
              <div className="ag-body">
                <div>
                  <h3>Reserve a study room</h3>
                  <p className="ag-label">Date</p>
                  <div className="ag-days">
                    {DAYS.map(([day, date]) => {
                      const target = date === 10;
                      return (
                        <span key={day} className={`ag-day ${target && reached("date") ? "ag-sel" : ""}`} data-t={target ? "thu" : undefined}>
                          {day}
                          <small>Dec {date}</small>
                          {target && shown === "date" ? <i className="ag-hl" /> : null}
                        </span>
                      );
                    })}
                  </div>
                  <p className="ag-label">Start time</p>
                  <div className="ag-slots">
                    {SLOTS.map(([time, taken]) => {
                      const target = time === "4:00 PM";
                      return (
                        <span
                          key={time}
                          className={`ag-slot ${taken ? "ag-taken" : ""} ${target && reached("time") ? "ag-sel" : ""}`}
                          data-t={target ? "t4" : undefined}
                        >
                          {time}
                          {target && shown === "time" ? <i className="ag-hl" /> : null}
                        </span>
                      );
                    })}
                  </div>
                  <div className="ag-two">
                    <div>
                      <p className="ag-label">Duration</p>
                      <div className="ag-field" data-t="len">
                        <span className="ag-swap ag-keep" data-set={reached("length") || undefined}>
                          <span>1 hour</span>
                          <span>2 hours</span>
                        </span>
                        <Icon name="chevd" />
                        {shown === "length" ? <i className="ag-hl" /> : null}
                      </div>
                    </div>
                    <div>
                      <p className="ag-label">Reservation name</p>
                      <div className="ag-field" data-t="name">
                        <span className="ag-swap" data-set={reached("name") || undefined}>
                          <span>On the door display</span>
                          <span>CS 3410 study group</span>
                        </span>
                        {shown === "name" ? <i className="ag-hl" /> : null}
                      </div>
                    </div>
                  </div>
                  <p className="ag-label">Room</p>
                  <div className="ag-rooms">
                    <div className={`ag-room ${reached("room") ? "ag-sel" : ""}`} data-t="r204">
                      <i />
                      <span>
                        <b>Room 204</b>
                        <small>6 seats · whiteboard · display</small>
                      </span>
                      <span className="ag-free">Free 2:00 to 8:00 PM</span>
                      {shown === "room" ? <i className="ag-hl" /> : null}
                    </div>
                    <div className="ag-room">
                      <i />
                      <span>
                        <b>Room 210</b>
                        <small>4 seats · no whiteboard</small>
                      </span>
                      <span className="ag-free">Free 4:00 to 7:00 PM</span>
                    </div>
                  </div>
                  <div className="ag-gowrap">
                    <div className="ag-go" data-t="go">
                      Reserve room
                    </div>
                    <div className="ag-done">
                      <Icon name="check" />
                      Reserved. Room 204, Thursday 4:00 to 6:00 PM.
                    </div>
                    <div
                      className="ag-ask ap j-glass"
                      data-auto={auto || undefined}
                      onPointerEnter={() => setDeciding(true)}
                      onPointerLeave={() => setDeciding(false)}
                    >
                      <p className="ap-title">
                        <Fav site="olin" />
                        Sol wants to send this reservation
                      </p>
                      <dl className="ap-facts">
                        <dt>Site</dt>
                        <dd>library.olin.edu, signed in as maya23</dd>
                        <dt>Room</dt>
                        <dd>204 · Thu, Dec 10 · 4:00 to 6:00 PM</dd>
                        <dt>Name</dt>
                        <dd>CS 3410 study group</dd>
                      </dl>
                      <div className="ap-acts">
                        <button
                          type="button"
                          className={`j-btn j-primary ${auto === 2 ? "j-pressed" : ""}`}
                          tabIndex={-1}
                          onClick={() => go("done")}
                        >
                          Approve once
                        </button>
                        <button type="button" className="j-btn" tabIndex={-1} onClick={() => go("mine")}>
                          Take over
                        </button>
                        <span className="j-grow" />
                        <button type="button" className="j-btn j-ghost" tabIndex={-1} onClick={() => go("denied")}>
                          Deny
                        </button>
                      </div>
                      <UserCursor className="ag-ucur" />
                    </div>
                  </div>
                </div>
                <aside className="ag-sum">
                  <h4>Your reservation</h4>
                  <dl>
                    <dt>Date</dt>
                    <dd>{reached("date") ? "Thu, Dec 10" : "Not picked"}</dd>
                    <dt>Time</dt>
                    <dd>{reached("length") ? "4:00 to 6:00 PM" : reached("time") ? "4:00 PM" : "Not picked"}</dd>
                    <dt>Room</dt>
                    <dd>{reached("room") ? "Room 204" : "Not picked"}</dd>
                    <dt>Name</dt>
                    <dd>{reached("name") ? "CS 3410 study group" : "None"}</dd>
                  </dl>
                  <p>Signed in as maya23@olin.edu. You can hold one room for up to 3 hours a day.</p>
                </aside>
              </div>
              <span className="ag-cur" data-on={driving || undefined} style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}>
                <AgentCursor name="Sol" />
                {driving && TARGET[shown] ? <i className="ag-ripple" key={shown} /> : null}
              </span>
            </div>

            <div className="ag-composer co j-glass">
              <div className="co-in">
                <Icon name="search" />
                <span className="co-text">
                  <Typed text={PROMPT} run={running && phase === "compose"} onDone={() => setTyped(true)} />
                </span>
                <span className="j-chip">
                  <Fav site="cal" size={12} />
                  Thursday · Calendar
                </span>
              </div>
              <div className="co-row co-top">
                <span className="j-tg">
                  <Icon name="thread" />
                </span>
                <span className="j-t">
                  <b>Ask Sol</b> to do this
                </span>
                <span className="j-key">Ctrl</span>
                <span className="j-key">↵</span>
              </div>
              <div className="co-row">
                <Fav site="google" />
                <span className="j-t">Search Google for &quot;book a study room&quot;</span>
                <span className="co-kind">Search</span>
              </div>
              <div className="co-foot">
                <span>↵ Open</span>
                <span>Ctrl+↵ Ask Sol</span>
                <span className="j-grow" />
                <span className="j-chip">
                  Sol
                  <Icon name="chevd" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </Stage>
      {reduced ? null : (
        <button type="button" className="ag-pause" onClick={() => setPaused((value) => !value)} aria-pressed={paused}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            {paused ? <path d="M5 3.4v9.2L12.4 8z" /> : <path d="M4.6 3.4h2.2v9.2H4.6zM9.2 3.4h2.2v9.2H9.2z" />}
          </svg>
          {paused ? "Play the demo" : "Pause the demo"}
        </button>
      )}
    </figure>
  );
}

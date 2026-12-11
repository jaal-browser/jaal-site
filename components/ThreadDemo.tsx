"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { Fav, Icon, SideFoot, SideTop, TabRow, type FavName, type IconName } from "./Kit";
import { Stage } from "./Stage";

// The thread page: a question, the steps the agent took, and an answer that reads like a
// document. The tabs the agent is using sit under the thread's row in the sidebar.

type Lab = "chatgpt" | "claude";
const MODELS: Array<{ lab: Lab; plan: string; names: string[] }> = [
  { lab: "chatgpt", plan: "ChatGPT", names: ["GPT-6.2 Sol", "GPT-6.2", "GPT-6 Luna"] },
  { lab: "claude", plan: "Claude", names: ["Opus 5.5", "Sonnet 5.5", "Haiku 5.5"] },
];
const EFFORTS = ["Low", "Medium", "High", "Extra high"];

const STEPS: Array<{ icon: IconName; verb: string; fav?: FavName; what: string; size: string }> = [
  { icon: "eye", verb: "Read", fav: "wiki", what: "Compound interest", size: "2,140 words" },
  { icon: "search", verb: "Searched", what: "“S&P 500 average annual return since 1957”", size: "8 results" },
  { icon: "eye", verb: "Read", fav: "nyt", what: "How Much to Save for Retirement", size: "1,480 words" },
  { icon: "eye", verb: "Read", fav: "reddit", what: "r/Bogleheads · 30 years in", size: "960 words" },
];
const TABLE: string[][] = [
  ["4% (bonds)", "$14,802", "$21,911", "$32,434"],
  ["7% (after inflation)", "$19,672", "$38,697", "$76,123"],
  ["10% (nominal)", "$25,937", "$67,275", "$174,494"],
];
const KIDS: Array<[FavName, string]> = [
  ["wiki", "Compound interest"],
  ["nyt", "How Much to Save for Retirement"],
  ["reddit", "r/Bogleheads · 30 years in"],
];

// One beat per step, then the answer, then the table. The last beat is the finished thread.
const LAST = STEPS.length + 2;
const HOLD = [900, 1000, 1100, 1000, 1100, 900, 5200];

const WIDE = { width: 1120, height: 660 };
const NARROW = { width: 400, height: 640, below: 760 };

export function ThreadDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.3);
  const reduced = useReducedMotion();
  const [beat, setBeat] = useState(0);
  const [model, setModel] = useState({ lab: "chatgpt" as Lab, name: "GPT-6.2 Sol" });
  const [effort, setEffort] = useState("High");
  const [picking, setPicking] = useState(false);

  const shown = reduced ? LAST : beat;
  const done = shown >= LAST;
  // The step the agent is on shows as live; the ones before it are finished.
  const steps = Math.min(shown + 1, STEPS.length);

  // The run loops while it is on screen, and waits while someone is choosing a model.
  useEffect(() => {
    if (!inView || reduced || picking) return;
    const timer = setTimeout(() => setBeat(beat >= LAST ? 0 : beat + 1), HOLD[beat]);
    return () => clearTimeout(timer);
  }, [inView, reduced, picking, beat]);

  useEffect(() => {
    if (!picking) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPicking(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [picking]);

  return (
    <div ref={rootRef} className="thd">
      <Stage wide={WIDE} narrow={NARROW}>
        <div className="j j-win th-win">
          <div className="j-side" aria-hidden="true">
            <SideTop />
            <div className="j-url">
              <span className="j-t">
                <b>jaal</b>/thread/index-fund-growth
              </span>
            </div>
            <div className="j-row j-quiet th-new">
              <Icon name="plus" />
              <span className="j-t">New tab</span>
            </div>
            <div className="j-divider">
              <span>Today</span>
              <hr />
            </div>
            <div className="j-row j-thread j-on">
              <Fav site={model.lab} />
              <span className="j-t">Index fund growth</span>
              {done ? <Icon name="check" className="th-ok" /> : <i className="j-spin" />}
            </div>
            <div className="j-kids">
              {KIDS.slice(0, Math.min(3, Math.max(1, shown))).map(([fav, title], index, list) => (
                <TabRow key={title} fav={fav} title={title} mark={!done && index === list.length - 1 ? "driving" : undefined} />
              ))}
            </div>
            <div className="j-row j-thread">
              <Fav site="claude" />
              <span className="j-t">File the favicon bug</span>
              <i className="th-needs" />
            </div>
            <TabRow fav="rust" title="Understanding Ownership" />
            <TabRow fav="gh" title="Fix flaky login test · PR #214" />
            <TabRow fav="yt" title="Lo-fi beats to study to" />
            <span className="j-grow" />
            <SideFoot active={2} />
          </div>
          <div className="j-page th">
            <div className="th-col">
              <div className="th-turn" aria-hidden="true">
                <p className="th-ask">
                  How much would $10k grow in an index fund over 30 years? Use{" "}
                  <span className="th-ref">
                    <Fav site="wiki" size={14} />
                    Compound interest
                  </span>{" "}
                  and show a table.
                </p>
                <p className="th-meta">
                  <Fav site={model.lab} size={12} />
                  {model.name} · {effort}
                </p>
              </div>
              <div className="th-work" aria-hidden="true">
                <p className="th-sum">
                  <Icon name="chevd" />
                  {done ? "Worked for 58s · read 3 pages, searched once" : "Working · reading and searching"}
                </p>
                <ol className="th-steps">
                  {STEPS.slice(0, steps).map((step, index) => {
                    const live = !done && shown < STEPS.length && index === steps - 1;
                    return (
                      <li key={step.what} data-live={live || undefined}>
                        {live ? <i className="j-spin" /> : <Icon name={step.icon} />}
                        <span className="th-verb">{live && step.verb === "Read" ? "Reading" : live ? "Searching" : step.verb}</span>
                        {step.fav ? <Fav site={step.fav} size={14} /> : null}
                        <span className="j-t">{step.what}</span>
                        {live ? null : <span className="th-size">{step.size}</span>}
                      </li>
                    );
                  })}
                </ol>
              </div>
              {shown > STEPS.length ? (
                <div className="th-answer" aria-hidden="true">
                  <p>
                    With yearly compounding, the balance after <i>t</i> years is <i>A = P(1 + r)ᵗ</i>. The S&amp;P 500 has returned
                    about 10% a year before inflation, or 7% after it.{" "}
                    <span className="th-cite">
                      <Fav site="wiki" size={12} />
                      Wikipedia
                    </span>
                  </p>
                  {shown > STEPS.length + 1 ? (
                    <>
                      <table>
                        <thead>
                          <tr>
                            <th>Yearly return</th>
                            <th>10 years</th>
                            <th>20 years</th>
                            <th>30 years</th>
                          </tr>
                        </thead>
                        <tbody>
                          {TABLE.map((row) => (
                            <tr key={row[0]}>
                              {row.map((cell) => (
                                <td key={cell}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <p className="th-last">At 10%, the last decade adds more than the first two together.</p>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
            <div className="th-box">
              {picking ? (
                <div className="th-pick j-glass" role="dialog" aria-label="Pick a model">
                  <div className="th-models">
                    {MODELS.map((group) => (
                      <div key={group.lab} role="group" aria-label={`${group.plan} models`}>
                        <p className="th-plan">{group.plan}</p>
                        {group.names.map((name) => (
                          <button
                            key={name}
                            type="button"
                            className="th-opt"
                            aria-pressed={model.name === name}
                            onClick={() => setModel({ lab: group.lab, name })}
                          >
                            <Fav site={group.lab} />
                            <span className="j-t">{name}</span>
                            {model.name === name ? <Icon name="check" /> : null}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="th-efforts" role="group" aria-label="Effort">
                    <p className="th-plan">Effort</p>
                    {EFFORTS.map((level) => (
                      <button key={level} type="button" className="th-opt" aria-pressed={effort === level} onClick={() => setEffort(level)}>
                        <span className="j-t">{level}</span>
                        {effort === level ? <Icon name="check" /> : null}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              <p className="th-hint" aria-hidden="true">
                {done ? "Ask a follow-up" : "Steer the agent, or ask a follow-up"}
              </p>
              <div className="th-tools">
                <span className="j-ib" aria-hidden="true">
                  <Icon name="plus" />
                </span>
                <span className="j-grow" />
                <button type="button" className="th-chip" aria-expanded={picking} onClick={() => setPicking((value) => !value)}>
                  <Fav site={model.lab} />
                  <b>{model.name}</b>
                  {effort}
                  <Icon name="chevd" />
                </button>
                <span className="th-send" aria-hidden="true">
                  {done ? <Icon name="send" /> : <i />}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Stage>
      <p className="sr-only">
        A thread page in jaal. The question asks how much $10,000 would grow in an index fund over 30 years. The agent read three
        pages and searched once, each shown as one line, then answered with a short explanation and a table. The three pages it
        read sit under the thread in the sidebar. A button at the bottom picks the model, from a ChatGPT or Claude plan, and how
        hard it thinks.
      </p>
    </div>
  );
}

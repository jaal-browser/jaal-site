"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { AgentCursor, DitherFrame, Fav, Favorites, FolderIcon, Icon, SideFoot, SideTop, SpaceIcon, SPACES, TabRow, UserCursor, type FavName } from "./Kit";
import { Stage } from "./Stage";

/* ------------------------------------------------------------------ Clean up */

type Home = "trip" | "cs" | "dev" | "stay";
const MESSY: Array<{ id: string; fav: FavName; title: string; home: Home }> = [
  { id: "pr", fav: "gh", title: "Fix flaky login test · PR #214", home: "dev" },
  { id: "flights", fav: "google", title: "Flights to Lisbon", home: "trip" },
  { id: "lecture", fav: "notion", title: "Lecture 14: Paging and TLBs", home: "cs" },
  { id: "lofi", fav: "yt", title: "Lo-fi beats to study to", home: "stay" },
  { id: "loft", fav: "airbnb", title: "Alfama loft · Airbnb", home: "trip" },
  { id: "deploys", fav: "vercel", title: "tally · Deployments", home: "dev" },
  { id: "survey", fav: "arxiv", title: "A survey of TLB designs", home: "cs" },
  { id: "map", fav: "maps", title: "Lisbon · Google Maps", home: "trip" },
  { id: "shootdown", fav: "so", title: "What is a TLB shootdown?", home: "cs" },
  { id: "inbox", fav: "gmail", title: "Inbox (3)", home: "stay" },
  { id: "grid", fav: "mdn", title: "CSS grid layout · MDN", home: "dev" },
];
const CLEAN_ORDER: Home[] = ["trip", "cs", "stay"];
const FOLDER_NAME: Partial<Record<Home, string>> = { trip: "Trip to Lisbon", cs: "CS 3410" };
const MOVED = MESSY.filter((tab) => tab.home !== "stay").length;
const SIDEBAR = { width: 300, height: 652 };

// Where each row sits once Clean up has run: folders first, then what stayed in Today.
function cleanRows() {
  const rows = new Map<string, number>();
  let row = 0;
  for (const home of CLEAN_ORDER) {
    if (FOLDER_NAME[home]) {
      rows.set(`folder-${home}`, row);
      row += 1;
    }
    for (const tab of MESSY.filter((candidate) => candidate.home === home)) {
      rows.set(tab.id, row);
      row += 1;
    }
  }
  return rows;
}
const CLEAN_ROWS = cleanRows();

export function CleanupDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.5);
  const [clean, setClean] = useState(false);
  const [touched, setTouched] = useState(false);

  // People who don't press the button still see it happen, once.
  useEffect(() => {
    if (!inView || touched || clean) return;
    const timer = setTimeout(() => setClean(true), 1400);
    return () => clearTimeout(timer);
  }, [inView, touched, clean]);

  const press = (next: boolean) => {
    setTouched(true);
    setClean(next);
  };

  return (
    <div ref={rootRef} className="cu">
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
            <div className="j-divider">
              <hr />
              <button type="button" className="cu-go" data-hint={!clean && !touched ? "" : undefined} onClick={() => press(true)} disabled={clean}>
                <Icon name="broom" />
                Clean up
              </button>
              <span className="j-act" aria-hidden="true">
                <Icon name="trash" />
                Clear
              </span>
            </div>
            <div className="cu-list" style={{ height: MESSY.length * 36 }} aria-hidden="true">
              {CLEAN_ORDER.filter((home) => FOLDER_NAME[home]).map((home) => (
                <div
                  key={home}
                  className="j-row cu-folder"
                  data-on={clean || undefined}
                  style={{ "--y": CLEAN_ROWS.get(`folder-${home}`), "--d": clean ? "260ms" : "0ms" } as CSSProperties}
                >
                  <FolderIcon open />
                  <span className="j-t">{FOLDER_NAME[home]}</span>
                  <span className="j-n">3</span>
                </div>
              ))}
              {MESSY.map((tab, index) => {
                const gone = clean && tab.home === "dev";
                const row = clean && !gone ? CLEAN_ROWS.get(tab.id)! : index;
                return (
                  <div
                    key={tab.id}
                    className="j-row"
                    data-kid={clean && FOLDER_NAME[tab.home] ? "" : undefined}
                    data-gone={gone || undefined}
                    style={{ "--y": row, "--d": clean ? `${index * 34}ms` : "0ms" } as CSSProperties}
                  >
                    <Fav site={tab.fav} />
                    <span className="j-t">{tab.title}</span>
                  </div>
                );
              })}
            </div>
            <span className="j-grow" />
            <div aria-hidden="true">
              <SideFoot badge={clean ? { space: 1, text: "+3" } : undefined} />
            </div>
          </div>
          <div className="cu-toast" data-on={clean || undefined}>
            Moved {MOVED} tabs
            <button type="button" onClick={() => press(false)} tabIndex={clean ? 0 : -1}>
              Undo
            </button>
          </div>
        </div>
      </Stage>
      <p className="sr-only" role="status">
        {clean
          ? `Clean up moved ${MOVED} of 11 tabs: three into a new Trip to Lisbon folder, three into a CS 3410 folder and three to the Dev space. Two stayed in Today.`
          : "Eleven unsorted tabs in Today."}
      </p>
    </div>
  );
}

/* ------------------------------------------------------- Approve, take over, sign in */

function useReset<T>(value: T, initial: T, set: (next: T) => void, after: number) {
  useEffect(() => {
    if (value === initial) return;
    const timer = setTimeout(() => set(initial), after);
    return () => clearTimeout(timer);
    // The setter is stable; only a new value restarts the wait.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
}

export function ApproveVignette() {
  const [state, setState] = useState<"ask" | "sent" | "denied">("ask");
  useReset(state, "ask", setState, 3200);
  return (
    <div className="j vg">
      {state === "ask" ? (
        <div className="ap">
          <p className="ap-title">
            <Fav site="gh" />
            Sol wants to post this comment
          </p>
          <dl className="ap-facts">
            <dt>Site</dt>
            <dd>github.com, signed in as maya23</dd>
            <dt>Where</dt>
            <dd>tally · PR #214</dd>
            <dt>Text</dt>
            <dd>Rebased on main. The login test passes now.</dd>
          </dl>
          <div className="ap-acts">
            <button type="button" className="j-btn j-primary" onClick={() => setState("sent")}>
              Approve once
            </button>
            <span className="j-grow" />
            <button type="button" className="j-btn j-ghost" onClick={() => setState("denied")}>
              Deny
            </button>
          </div>
        </div>
      ) : (
        <p className="vg-result" data-tone={state === "denied" ? "stop" : undefined} role="status">
          <Icon name={state === "sent" ? "check" : "stop"} />
          <span>
            {state === "sent" ? "Posted. GitHub confirmed it." : "Denied. Nothing was sent."}
            <br />
            <small>{state === "sent" ? "It goes on the thread's receipt." : "The agent is told, and it can't try another way."}</small>
          </span>
        </p>
      )}
    </div>
  );
}

export function TakeOverVignette() {
  const [mine, setMine] = useState(false);
  return (
    <div className="j vg">
      <div className="to" data-mine={mine || undefined}>
        <div className="to-bar">
          <span className="j-tg">
            <Icon name={mine ? "hand" : "thread"} />
          </span>
          <b>{mine ? "You're driving" : "Sol is driving"}</b>
          <span className="j-grow" />
          <button type="button" className={`j-btn ${mine ? "j-primary" : "j-raised"}`} onClick={() => setMine((value) => !value)}>
            {mine ? null : <Icon name="hand" />}
            {mine ? "Give back" : "Take over"}
          </button>
        </div>
        <div className="to-page" aria-hidden="true">
          <DitherFrame />
          <p className="ag-label">Reservation name</p>
          <div className="ag-field">{mine ? <span>CS 3410 group, bring markers<i className="j-caret" /></span> : <span>CS 3410 study group</span>}</div>
          <span className="ag-cur">
            <AgentCursor name="Sol" />
          </span>
          <UserCursor className="ag-ucur" />
        </div>
      </div>
      <p className="sr-only" role="status">
        {mine ? "You are driving. The agent is paused and will be told what you changed." : "The agent is driving this tab."}
      </p>
    </div>
  );
}

export function SignInVignette() {
  const [state, setState] = useState<"pick" | "hello" | "done">("pick");
  const [account, setAccount] = useState("maya23");
  useEffect(() => {
    if (state === "pick") return;
    const timer = setTimeout(() => setState(state === "hello" ? "done" : "pick"), state === "hello" ? 1300 : 4200);
    return () => clearTimeout(timer);
  }, [state]);
  const pick = (name: string) => {
    setAccount(name);
    setState("hello");
  };
  return (
    <div className="j vg">
      <div className="si">
        <div className="si-head">
          <Fav site="gh" />
          {state === "done" ? `Signed in as ${account}` : "Sol needs to sign in to github.com"}
        </div>
        {state === "pick" ? (
          <>
            <button type="button" className="si-acct" onClick={() => pick("maya23")}>
              <Icon name="lock" />
              <span>
                maya23<small>Saved in jaal</small>
              </span>
              <span className="j-key">Use</span>
            </button>
            <button type="button" className="si-acct" onClick={() => pick("maya-work")}>
              <Fav site="onepassword" />
              <span>
                maya-work<small>From 1Password</small>
              </span>
              <span className="j-key">Use</span>
            </button>
          </>
        ) : state === "hello" ? (
          <div className="si-wait" role="status">
            <Icon name="face" />
            Windows Hello is checking it&apos;s you
          </div>
        ) : (
          <div className="si-done" role="status">
            <span>jaal filled the form itself. The model got one line back:</span>
            <code>sign_in → signed_in</code>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- One box */

const SITES: Array<[string, FavName]> = [
  ["github.com", "gh"],
  ["youtube.com", "yt"],
  ["figma.com", "figma"],
  ["notion.so", "notion"],
  ["reddit.com", "reddit"],
  ["linear.app", "linear"],
  ["vercel.com", "vercel"],
  ["claude.ai", "claude"],
  ["wikipedia.org", "wiki"],
  ["arxiv.org", "arxiv"],
  ["stackoverflow.com", "so"],
];
const BANGS: Record<string, [FavName, string]> = {
  yt: ["yt", "YouTube"],
  g: ["google", "Google"],
  w: ["wiki", "Wikipedia"],
  gh: ["gh", "GitHub"],
  r: ["reddit", "Reddit"],
};
const QUESTION = /\?$|^(what|how|why|which|who|when|where|compare|summarize|explain|find|book|is|are|can|should|does|do)\s/i;
const COMMAND = /^(move|close|pin|clean|mute|new space|split|archive)\b/i;
const EXAMPLES = ["git", "!yt lofi beats", "which of these plans is cheaper?", "move this tab to dev"];

type Result = { icon: ReactNode; text: ReactNode; kind: string };
const threadIcon = (
  <span className="j-tg">
    <Icon name="thread" />
  </span>
);
const quote = (text: string) => `"${text.length > 34 ? `${text.slice(0, 34)}…` : text}"`;

/** What the address bar would offer for this text, best first. A small copy of the real ranking. */
function resultsFor(raw: string): Result[] {
  const text = raw.trim();
  if (text === "") {
    return [
      { icon: <Fav site="notion" />, text: "Lecture 14: Paging and TLBs", kind: "Switch to tab" },
      { icon: <Fav site="gh" />, text: "Fix flaky login test · PR #214", kind: "Switch to tab" },
      { icon: <Icon name="library" />, text: "Library", kind: "Open" },
    ];
  }
  const search: Result = { icon: <Fav site="google" />, text: `Search Google for ${quote(text)}`, kind: "Search" };
  const ask: Result = { icon: threadIcon, text: <><b>Ask Sol</b> {quote(text)}</>, kind: "Ctrl ↵" };

  const bang = /^!(\w+)\s*(.*)$/.exec(text);
  if (bang && BANGS[bang[1].toLowerCase()]) {
    const [fav, name] = BANGS[bang[1].toLowerCase()];
    const query = bang[2];
    return [{ icon: <Fav site={fav} />, text: query ? `Search ${name} for ${quote(query)}` : `Search ${name}`, kind: "Bang" }, search];
  }
  if (COMMAND.test(text)) {
    const lower = text.toLowerCase();
    const label = lower.startsWith("clean")
      ? "Clean up Today"
      : lower.startsWith("move") && lower.includes("dev")
        ? "Move this tab to the Dev space"
        : `${text[0].toUpperCase()}${text.slice(1)}`;
    return [{ icon: <Icon name={lower.startsWith("clean") ? "broom" : "spark"} />, text: label, kind: "Command" }, ask, search];
  }
  if (QUESTION.test(text)) return [{ ...ask, kind: "Ask" }, search];

  const site = text.includes(" ") || text.length < 2 ? undefined : SITES.find(([domain]) => domain.startsWith(text.toLowerCase()));
  if (site) {
    return [{ icon: <Fav site={site[1]} />, text: <><b>{site[0]}</b></>, kind: "Open" }, search, ask];
  }
  return [search, ask];
}

export function ComposerDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inView = useInView(rootRef, 0.5);
  const reduced = useReducedMotion();
  const inputId = useId();
  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);
  const [fired, setFired] = useState(false);

  // Until someone types, the box types its own examples.
  useEffect(() => {
    if (touched || !inView || reduced) return;
    let example = 0;
    let typed = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const target = EXAMPLES[example];
      if (typed < target.length) {
        typed += 1;
        setText(target.slice(0, typed));
        timer = setTimeout(step, 55);
      } else {
        timer = setTimeout(() => {
          example = (example + 1) % EXAMPLES.length;
          typed = 0;
          setText("");
          timer = setTimeout(step, 350);
        }, 1900);
      }
    };
    timer = setTimeout(step, 500);
    return () => clearTimeout(timer);
  }, [touched, inView, reduced]);

  useEffect(() => {
    if (!fired) return;
    const timer = setTimeout(() => {
      setFired(false);
      setText("");
    }, 520);
    return () => clearTimeout(timer);
  }, [fired]);

  const results = resultsFor(text);
  const take = (value: string) => {
    setTouched(true);
    setText(value);
  };

  return (
    <div ref={rootRef} className="j">
      <div className="cb">
        <div className="co-in">
          <Icon name="search" />
          <label className="sr-only" htmlFor={inputId}>
            Try jaal&apos;s address bar
          </label>
          <input
            ref={inputRef}
            id={inputId}
            className="cb-input"
            value={text}
            placeholder="A site, a search, a question, a command"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            onFocus={() => {
              if (!touched) take("");
            }}
            onChange={(event) => take(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && text.trim() !== "") setFired(true);
            }}
          />
          <span className="j-chip">
            Sol
            <Icon name="chevd" />
          </span>
        </div>
        <div aria-live={touched ? "polite" : "off"}>
          {results.map((result, index) => (
            <div key={`${index}-${result.kind}`} className={`co-row ${index === 0 ? "co-top" : ""}`} data-fired={index === 0 && fired ? "" : undefined}>
              {result.icon}
              <span className="j-t">{result.text}</span>
              <span className="co-kind">{result.kind}</span>
            </div>
          ))}
        </div>
        <div className="co-foot">
          <span>↵ does the first row</span>
          <span>Ctrl+↵ asks Sol</span>
        </div>
      </div>
      <div className="cb-tries">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            className="cb-try"
            onClick={() => {
              take(example);
              inputRef.current?.focus();
            }}
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Terminal */

const SESSION: Array<[string, string, number]> = [
  ["te-mut", "# Claude Code is fixing a login test. It checks the page in jaal.", 300],
  ["te-cmd", "jaal open localhost:3000/login", 900],
  ["te-mut", 't1 page "Sign in · Tally"   settled 310 ms', 420],
  ["", 'e1 heading "Welcome back" l1', 80],
  ["", 'e2 textbox "Email" focused', 80],
  ["", 'e3 textbox "Password" password', 80],
  ["", 'e4 button "Sign in"', 80],
  ["te-cmd", "jaal sign-in t1", 1000],
  ["te-say", "signed_in  maya23@olin.edu", 620],
  ["te-cmd", 'jaal find t1 "Problem Set 6"', 1000],
  ["te-add", 'e62 link "Problem Set 6 · due Friday"', 420],
  ["te-cmd", "jaal done", 1000],
  ["te-mut", "session ended · 1 tab released", 320],
];

export function TerminalDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, 0.4);
  const reduced = useReducedMotion();
  const [count, setCount] = useState(0);
  const shown = reduced ? SESSION.length : count;

  useEffect(() => {
    if (!inView || reduced || count >= SESSION.length) return;
    const timer = setTimeout(() => setCount(count + 1), SESSION[count][2]);
    return () => clearTimeout(timer);
  }, [inView, reduced, count]);

  return (
    <div ref={rootRef} className="te">
      <div className="te-top">
        <Fav site="claude" size={14} />
        Claude Code · ~/dev/tally
      </div>
      <pre className="te-body" aria-label="A terminal session where a coding agent uses the jaal command">
        {SESSION.slice(0, shown).map(([tone, line]) => (
          <span key={line} className={tone}>
            {line}
          </span>
        ))}
        {shown < SESSION.length ? <span className="te-cmd"><i className="j-caret" /></span> : null}
      </pre>
    </div>
  );
}

export function PairingCard() {
  const [state, setState] = useState<"ask" | "paired">("ask");
  useReset(state, "ask", setState, 3600);
  return (
    <div className="j">
      <div className="pair">
        <p className="ap-title">
          <Fav site="claude" />
          {state === "ask" ? "Claude Code wants to use jaal" : "Claude Code is paired"}
        </p>
        <dl className="ap-facts">
          <dt>Works in</dt>
          <dd>The Agents space, its own profile</dd>
          <dt>Can</dt>
          <dd>Read and act, on any site</dd>
          <dt>Until</dt>
          <dd>30 days without use</dd>
        </dl>
        {state === "ask" ? (
          <div className="ap-acts">
            <button type="button" className="j-btn j-primary" onClick={() => setState("paired")}>
              Approve
            </button>
            <span className="j-grow" />
            <button type="button" className="j-btn j-ghost" disabled>
              Change
            </button>
          </div>
        ) : (
          <p className="vg-result" role="status">
            <Icon name="check" />
            Asked once. Its sessions show up as threads.
          </p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Tiles */

export function SpacesTile() {
  const [active, setActive] = useState(0);
  const tabs: Array<Array<[FavName, string]>> = [
    [["notion", "Lecture 14: Paging and TLBs"], ["arxiv", "A survey of TLB designs"]],
    [["gh", "Fix flaky login test · PR #214"], ["vercel", "tally · Deployments"]],
    [["airbnb", "Alfama loft · Airbnb"], ["spotify", "Deep focus"]],
    [["linear", "Q1 roadmap"], ["figma", "Onboarding flows"]],
  ];
  return (
    <div className="j">
      <div className="mini" style={{ "--tint": SPACES[active].hue } as CSSProperties}>
        <div className="j-row j-quiet" aria-hidden="true">
          <b>{SPACES[active].name}</b>
        </div>
        <div key={active} aria-hidden="true">
          {tabs[active].map(([fav, title], index) => (
            <TabRow key={title} fav={fav} title={title} on={index === 0} />
          ))}
        </div>
        <div className="mini-dots" role="group" aria-label="Pick a space">
          {SPACES.map((space, index) => (
            <button
              key={space.name}
              type="button"
              aria-pressed={index === active}
              aria-label={space.name}
              style={{ "--sh": space.hue } as CSSProperties}
              onClick={() => setActive(index)}
            >
              <SpaceIcon space={space} size={20} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AiSwitchTile() {
  const [on, setOn] = useState(true);
  return (
    <div className="j">
      <div className="mini">
        <button type="button" className="sw-row" role="switch" aria-checked={on} onClick={() => setOn((value) => !value)}>
          <span className="j-t">AI</span>
          <span className="sw" />
        </button>
        <div aria-hidden="true">
          <div className="j-fold" data-on={on || undefined}>
            <div>
              <div className="j-row j-thread">
                <span className="j-tg">
                  <Icon name="thread" />
                </span>
                <span className="j-t">Book a study room</span>
                <Icon name="check" />
              </div>
            </div>
          </div>
          <TabRow fav="notion" title="Lecture 14: Paging and TLBs" on />
          <TabRow fav="yt" title="Lo-fi beats to study to" />
        </div>
      </div>
    </div>
  );
}

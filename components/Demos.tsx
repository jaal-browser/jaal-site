"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { AgentCursor, AgentGlow, Fav, Icon, SpaceIcon, SPACES, TabRow, UserCursor, type FavName } from "./Kit";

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
        <div className="ap ask">
          <p className="ask-from">
            <Fav site="chatgpt" size={14} />
            <b>Sol</b>
            Fix the flaky login test
          </p>
          <p className="ask-q">
            Press <span className="ask-btn">Comment</span> on github.com?
          </p>
          <p className="ask-sub">Nothing has been sent yet.</p>
          <dl className="ask-facts">
            <dt>Where</dt>
            <dd>tally · PR #214</dd>
            <dt>Text</dt>
            <dd>Rebased on main. The login test passes now.</dd>
            <dt>As</dt>
            <dd>maya23</dd>
          </dl>
          <p className="ask-note">
            <Icon name="lock" />
            Asks again if anything changes
          </p>
          <div className="ap-acts">
            <span className="j-grow" />
            <button type="button" className="j-btn j-ghost" onClick={() => setState("denied")}>
              Deny
            </button>
            <button type="button" className="j-btn j-primary" onClick={() => setState("sent")}>
              Approve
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
          <AgentGlow />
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

const ACCOUNTS: Array<{ name: string; from: string; fav?: FavName }> = [
  { name: "maya23", from: "Saved in jaal" },
  { name: "maya-work", from: "From 1Password", fav: "onepassword" },
];
const SCOPES = ["Once", "This thread", "Always here"];
const SCOPE_SAYS: Record<string, string> = {
  Once: "This one sign-in. The next one asks again.",
  "This thread": "Until this thread ends, two hours at most.",
  "Always here": "On github.com, until 30 days go by unused.",
};

export function SignInVignette() {
  const [state, setState] = useState<"pick" | "hello" | "done">("pick");
  const [account, setAccount] = useState("maya23");
  const [scope, setScope] = useState("Once");
  useEffect(() => {
    if (state === "pick") return;
    const timer = setTimeout(() => setState(state === "hello" ? "done" : "pick"), state === "hello" ? 1300 : 4200);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <div className="j vg">
      <div className="si">
        {state === "pick" ? (
          <>
            <div className="si-top">
              <p className="ask-q">Sign in to github.com?</p>
              <p className="ask-sub">jaal types the password. Sol only hears that you&apos;re signed in.</p>
            </div>
            <div role="radiogroup" aria-label="Account">
              {ACCOUNTS.map((item) => (
                <button key={item.name} type="button" className="si-acct" role="radio" aria-checked={account === item.name} onClick={() => setAccount(item.name)}>
                  {item.fav ? <Fav site={item.fav} /> : <Icon name="key" />}
                  <span>
                    {item.name}
                    <small>{item.from}</small>
                  </span>
                  {account === item.name ? <Icon name="check" className="si-on" /> : null}
                </button>
              ))}
            </div>
            <div className="si-foot">
              <span className="va-seg" role="radiogroup" aria-label="How long this yes lasts">
                {SCOPES.map((item) => (
                  <button key={item} type="button" role="radio" aria-checked={scope === item} onClick={() => setScope(item)}>
                    {item}
                  </button>
                ))}
              </span>
              <button type="button" className="j-btn j-primary" onClick={() => setState("hello")}>
                <Icon name="face" />
                Sign in
              </button>
            </div>
          </>
        ) : state === "hello" ? (
          <div className="si-wait" role="status">
            <Icon name="face" />
            Windows Hello is checking it&apos;s you
          </div>
        ) : (
          <div className="si-done" role="status">
            <b>Signed in as {account}</b>
            <span>{SCOPE_SAYS[scope]} The model got one line back:</span>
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
const THREADS: Array<[string, FavName]> = [
  ["Index fund growth", "chatgpt"],
  ["Book a study room", "chatgpt"],
  ["File the favicon bug", "claude"],
];
const EXAMPLES = ["git", "!yt lofi beats", "index fund", "which of these plans is cheaper?", "move this tab to dev"];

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
      { icon: <Fav site="chatgpt" />, text: "Index fund growth", kind: "Thread" },
    ];
  }
  const search: Result = { icon: <Fav site="google" />, text: `Search Google for ${quote(text)}`, kind: "Search" };
  const ask: Result = { icon: threadIcon, text: <><b>New thread</b> {quote(text)}</>, kind: "Ctrl ↵" };
  if (/^(new )?thread$/i.test(text)) return [{ icon: threadIcon, text: <b>New thread</b>, kind: "Open" }, search];
  const thread = text.length >= 3 ? THREADS.find(([title]) => title.toLowerCase().includes(text.toLowerCase())) : undefined;
  if (thread) return [{ icon: <Fav site={thread[1]} />, text: <b>{thread[0]}</b>, kind: "Switch to thread" }, ask, search];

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
            placeholder="A site, a tab, a thread, a question"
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
          <span>Ctrl+↵ starts a thread</span>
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
              <SpaceIcon space={space} size={18} />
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
                <Fav site="chatgpt" />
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

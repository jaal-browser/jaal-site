"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { Fav, Icon, SpaceIcon, SPACES, TabRow, type FavName } from "./Kit";

// What an agent from outside jaal gets: the vault's rules for agents, the jaal command, the card
// that connects a coding agent, and the group its tabs sit in.

/* ------------------------------------------------------------------- Vault */

type Rule = "Allow" | "Ask first" | "Never";
const RULES: Rule[] = ["Allow", "Ask first", "Never"];
const PROFILES = [
  { id: "agent", name: "Agent profile", note: "For coding agents. 3 logins" },
  { id: "personal", name: "Personal", note: "Your own logins. 86 saved" },
  { id: "work", name: "Work", note: "Your own logins. 21 saved" },
] as const;
const LOCKED: Array<[string, string, string]> = [
  ["Payment cards", "Every time, with Windows Hello", "Always ask"],
  ["A login on a site it isn't saved for", "Even if you'd say yes", "Refused"],
  ["While the vault is locked", "Nothing fills", "Refused"],
];
const OUTCOME: Record<Rule, [string, string]> = {
  Allow: ["jaal fills the form and tells the agent one word.", "signed_in"],
  "Ask first": ["jaal asks you, with Windows Hello, before it fills anything.", "needs_user"],
  Never: ["jaal refuses, and no page can talk it round.", "denied"],
};

export function VaultDemo() {
  const [on, setOn] = useState(true);
  const [rules, setRules] = useState<Record<string, Rule>>({ agent: "Allow", personal: "Ask first", work: "Ask first" });
  const [last, setLast] = useState("personal");
  const profile = PROFILES.find((candidate) => candidate.id === last)!;
  const [text, status] = on ? OUTCOME[rules[last]] : ["jaal refuses every agent, in every profile.", "denied"];

  return (
    <div className="j">
      <div className="va">
        <div className="va-head">
          <div>
            <p className="va-crumb">
              <Icon name="key" />
              Vault
              <Icon name="chevr" />
              Agent access
            </p>
            <p className="va-sub">What agents may fill from your vault. They get a status back, never the password.</p>
          </div>
          <button type="button" className="va-main" role="switch" aria-checked={on} aria-label="Agents may use the vault" onClick={() => setOn((value) => !value)}>
            <span className="sw" />
          </button>
        </div>
        <div className="va-body" data-off={!on || undefined} inert={!on}>
          <p className="va-label">Logins</p>
          <div className="va-group">
            {PROFILES.map((item, index) => (
              <div key={item.id} className="va-row">
                <span className="va-ic" style={index > 0 ? ({ "--sh": SPACES[index === 1 ? 2 : 3].hue } as CSSProperties) : undefined}>
                  {index === 0 ? <Icon name="bot" /> : <SpaceIcon space={SPACES[index === 1 ? 2 : 3]} />}
                </span>
                <span className="va-name">
                  {item.name}
                  <small>{item.note}</small>
                </span>
                <span className="va-seg" role="radiogroup" aria-label={`${item.name}: what agents may do`}>
                  {RULES.map((rule) => (
                    <button
                      key={rule}
                      type="button"
                      role="radio"
                      aria-checked={rules[item.id] === rule}
                      onClick={() => {
                        setRules({ ...rules, [item.id]: rule });
                        setLast(item.id);
                      }}
                    >
                      {rule}
                    </button>
                  ))}
                </span>
              </div>
            ))}
          </div>
          <p className="va-label">Always</p>
          <div className="va-group">
            {LOCKED.map(([name, note, rule]) => (
              <div key={name} className="va-row">
                <span className="va-name">
                  {name}
                  <small>{note}</small>
                </span>
                <span className="va-lock">
                  <Icon name="lock" />
                  {rule}
                </span>
              </div>
            ))}
          </div>
        </div>
        <p className="va-out" role="status">
          <span>
            An agent asks to sign in from <b>{on ? profile.name : "any profile"}</b>. {text}
          </span>
          <code key={status}>sign_in → {status}</code>
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Terminal */

const SESSION: Array<[string, string, number]> = [
  ["te-mut", "# Claude Code is fixing a contact form. It tests it in jaal.", 300],
  ["te-cmd", 'jaal exec "Send a test message through Tally\'s contact form"', 900],
  ["te-mut", "session s1 · Agents space · 1 tab", 500],
  ["te-say", 'Sent. The page says "Thanks, we got your message."', 900],
  ["te-cmd", "jaal secret set RESEND_API_KEY", 1100],
  ["te-mut", "Paste the value, then press Enter: (hidden)", 420],
  ["te-add", "Kept in jaal's memory for 30 minutes. Never written to disk.", 520],
  ["te-cmd", 'jaal repl \'await tab.fill("Value", secret("RESEND_API_KEY"))\'', 1100],
  ["te-say", "filled Value with [secret RESEND_API_KEY]", 620],
  ["te-cmd", "jaal session list", 1000],
  ["te-mut", "s1  Fix the contact form  done  2 tabs", 320],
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
        {/* Lines still to come are in the page but not painted, so the box is its full height
            from the start and nothing under it moves while the session types out. */}
        {SESSION.map(([tone, line], index) =>
          index < shown ? (
            <span key={line} className={tone}>
              {line}
            </span>
          ) : (
            <span key={line} className={`${tone} te-wait`} aria-hidden="true">
              {index === shown ? <i className="j-caret" /> : null}
              <span>{line}</span>
            </span>
          ),
        )}
      </pre>
    </div>
  );
}

/* ------------------------------------------------------------ Pairing card */

const WHERE = [
  { id: "agent", name: "Agent profile", note: "Its own cookies, logins and tabs" },
  { id: "personal", name: "Personal", note: "Your own signed-in sites. Read only" },
] as const;

export function PairingCard() {
  const [state, setState] = useState<"ask" | "paired">("ask");
  const [where, setWhere] = useState<string>("agent");
  useEffect(() => {
    if (state === "ask") return;
    const timer = setTimeout(() => setState("ask"), 4200);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <div className="j">
      <div className="pair">
        <div className="pair-head">
          <span className="pair-logo">
            <Fav site="claude" size={20} />
          </span>
          <p>
            <b>{state === "ask" ? "Let Claude Code use jaal?" : "Claude Code is connected"}</b>
            <small>Asked by claude.exe, signed by Anthropic.</small>
          </p>
        </div>
        <p className="va-label">Where it works</p>
        {/* The choice stays on screen after Connect, so the card keeps its height. */}
        <div className="va-group" role="radiogroup" aria-label="Where it works" inert={state === "paired"}>
          {WHERE.map((item) => (
            <button key={item.id} type="button" className="pair-opt" role="radio" aria-checked={where === item.id} onClick={() => setWhere(item.id)}>
              <i className="pair-dot" />
              <span className="va-name">
                {item.name}
                <small>{item.note}</small>
              </span>
              {item.id === "agent" ? <span className="j-chip">Suggested</span> : null}
            </button>
          ))}
        </div>
        {state === "ask" ? (
          <div className="pair-foot">
            <p>
              <Icon name="shield" />
              Sending, buying, posting and deleting always come back to you.
            </p>
            <button type="button" className="j-btn j-primary" onClick={() => setState("paired")}>
              Connect
            </button>
          </div>
        ) : (
          <p className="vg-result pair-foot" role="status">
            <Icon name="check" />
            <span>
              Connected. Its tabs sit in one group in your sidebar.
              <br />
              <small>Revoke it any time in Settings.</small>
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------- Outside agents' tabs */

const GROUPS: Array<{ id: string; lab: FavName; title: string; agent: string; busy: boolean; tabs: Array<[FavName, string]> }> = [
  {
    id: "form",
    lab: "claude",
    title: "Fix the contact form",
    agent: "Claude Code",
    busy: true,
    tabs: [
      ["vercel", "Env variables · tally"],
      ["tally", "Contact us · Tally"],
    ],
  },
  {
    id: "landing",
    lab: "chatgpt",
    title: "Check the landing page",
    agent: "Codex",
    busy: false,
    tabs: [
      ["tally", "localhost:3000"],
      ["mdn", "CSS grid layout · MDN"],
      ["gh", "tally · Pull requests"],
    ],
  },
];

export function OutsideGroups() {
  const [open, setOpen] = useState<Record<string, boolean>>({ form: true, landing: false });
  return (
    <div className="j">
      <div className="mini og">
        {GROUPS.map((group) => (
          <div key={group.id} className="og-group" data-open={open[group.id] || undefined}>
            <button type="button" className="og-head" aria-expanded={open[group.id]} onClick={() => setOpen({ ...open, [group.id]: !open[group.id] })}>
              <Fav site={group.lab} />
              <span className="va-name">
                {group.title}
                <small>
                  {group.agent}
                  {open[group.id] ? "" : ` · ${group.tabs.length} tabs`}
                </small>
              </span>
              {group.busy ? <i className="j-spin" /> : null}
              <Icon name={open[group.id] ? "chevd" : "chevr"} />
            </button>
            <div className="j-fold" data-on={open[group.id] || undefined}>
              <div aria-hidden="true">
                {group.tabs.map(([fav, title], index) => (
                  <TabRow key={title} fav={fav} title={title} on={group.busy && index === 0} mark={group.busy && index === 0 ? "driving" : undefined} />
                ))}
              </div>
            </div>
          </div>
        ))}
        <div aria-hidden="true">
          <TabRow fav="notion" title="Lecture 14: Paging and TLBs" />
          <TabRow fav="yt" title="Lo-fi beats to study to" />
        </div>
      </div>
    </div>
  );
}

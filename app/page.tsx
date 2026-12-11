import type { CSSProperties } from "react";
import { AgentDemo } from "@/components/AgentDemo";
import { DayRail } from "@/components/DayRail";
import { DaySky } from "@/components/DaySky";
import { OutsideGroups, PairingCard, TerminalDemo, VaultDemo } from "@/components/AgentAccess";
import { CleanupDemo } from "@/components/CleanupDemo";
import { AiSwitchTile, ApproveVignette, ComposerDemo, SignInVignette, SpacesTile, TakeOverVignette } from "@/components/Demos";
import { ThreadDemo } from "@/components/ThreadDemo";
import { RewindDemo } from "@/components/RewindDemo";
import { WaitlistForm } from "@/components/WaitlistForm";
import { Wordmark } from "@/components/Wordmark";

// The page is one day with jaal. Every section carries the time it happens at (data-clock);
// scrolling moves the clock, the sky behind the page follows it, and the rail at the bottom
// shows where in the day you are. lib/day.ts reads these attributes.

const NUMBERS: Array<[string, string]> = [
  ["284 MB", "of memory with one page open, on Windows"],
  ["299 of 300", "frames on time while the sidebar scrolls through 5,000 tabs"],
  ["22% less", "memory than Helium, another Chromium browser, in our Mac test"],
];

const QUESTIONS: Array<[string, string]> = [
  [
    "When can I try it?",
    "The first builds run on Windows. Mac is next. When there is a build for your computer, you get one email.",
  ],
  [
    "Do I have to pay for the AI?",
    "Not to us. jaal uses the ChatGPT or Claude plan you already have and never asks for an API key. With neither connected, everything except the AI works.",
  ],
  [
    "Can the agent buy things or post as me?",
    "Not without you. Anything that submits a form stops at the button and shows you the site, the account and what is being sent. Payment forms ask every time.",
  ],
  [
    "Does the AI see my passwords?",
    "No. jaal fills logins itself, from your saved passwords or from 1Password. The model is told only whether the sign-in worked.",
  ],
  [
    "Can my coding agent use my logins?",
    "Only the ones you allow. In its own Agent profile, a saved login fills without asking. In your own profiles jaal asks first, with Windows Hello. Payment cards ask every time, and a login never fills on a site it wasn't saved for.",
  ],
  [
    "Where does Rewind keep what I saw?",
    "On your computer, in your profile folder. Nothing syncs. It is off until you turn it on, and it never records private windows, what you type, or pages with a password or payment field.",
  ],
  [
    "Will my Chrome extensions work?",
    "Yes. jaal is built on Chromium, the code inside Chrome, and installs extensions from the Chrome Web Store.",
  ],
  [
    "Is all of this finished?",
    "No. The browser, spaces, threads, Clean up and the jaal command run today. Browser use, the vault's rules for agents, MCP and Rewind are being built now, in the open on GitHub. Joining the waitlist is how you hear when there is a build to try.",
  ],
  [
    "What does the name mean?",
    "Jaal means net in Hindi. The icon is a kolam, a pattern drawn around a grid of dots with one unbroken line.",
  ],
];

function Kicker({ time, clock, children }: { time: string; clock: string; children: string }) {
  return (
    <p className="kicker">
      <time dateTime={clock}>{time}</time>
      {children}
    </p>
  );
}

export default function Page() {
  return (
    <>
      <DaySky />
      <main>
        <header className="hero" data-clock="08:00" data-label="Good morning">
          <nav className="nav" aria-label="jaal">
            <Wordmark line="#ffffff" dots="#ffd9c2" />
            <a className="nav-join" href="#join">
              Join the waitlist
            </a>
          </nav>
          <div className="hero-words">
            <p className="hero-tag">
              <i />
              Windows first. Mac next.
            </p>
            <h1 style={{ "--i": 1 } as CSSProperties}>Let your browser do the busywork.</h1>
            <p className="lede" style={{ "--i": 2 } as CSSProperties}>
              jaal is a fast, quiet browser with an agent built in. It books the room, fills in the form and sorts your open
              tabs, on the ChatGPT or Claude plan you already pay for.
            </p>
            <div style={{ "--i": 3, width: "100%" } as CSSProperties}>
              <WaitlistForm tone="onSky" align="center" />
            </div>
          </div>
          <AgentDemo />
          <ul className="facts">
            <li>
              <strong>On the plan you already pay for</strong>
              Connect ChatGPT or Claude. No API key and no second subscription.
            </li>
            <li>
              <strong>Nothing is sent without you</strong>
              Reading is free. Anything that submits a form waits for your OK.
            </li>
            <li>
              <strong>Off until you turn it on</strong>
              Skip the AI and jaal is still a whole browser. Nothing sits greyed out.
            </li>
          </ul>
        </header>

        <section className="panel" id="clean-up" data-clock="08:50" data-label="Clean up" aria-labelledby="clean-up-title">
          <div className="split">
            <div>
              <Kicker time="8:50 AM" clock="08:50">
                Clean up
              </Kicker>
              <h2 id="clean-up-title">Yesterday&apos;s tabs, sorted in one click.</h2>
              <p className="body">
                Clean up reads what each tab is about and files it. Trip tabs go into a trip folder, work tabs go to your work
                space, second copies go to the archive. Today&apos;s line says what it did and opens into every move, each with
                its own Put back.
              </p>
              <div className="rules">
                <p className="rules-title">You write the rules in your own words</p>
                <ul className="rules-list">
                  <li>GitHub and Vercel go to Dev.</li>
                  <li>Anything for a trip gets its own folder.</li>
                  <li>Leave my music where it is.</li>
                </ul>
                <p className="small">Want to see the moves before they happen? Turn on Ask first.</p>
              </div>
            </div>
            <div className="well">
              <CleanupDemo />
            </div>
          </div>
        </section>

        <section className="panel" id="browser-use" data-clock="10:15" data-label="Browser use" aria-labelledby="browser-use-title">
          <div className="center">
            <Kicker time="10:15 AM" clock="10:15">
              Browser use
            </Kicker>
            <h2 id="browser-use-title">It does the clicking. You keep the say.</h2>
            <p className="body">
              An agent works in its own tabs with a cursor you can watch. The browser holds every submit until you approve it,
              so no page can talk the model into sending something.
            </p>
          </div>
          <div className="cards">
            <div className="card">
              <ApproveVignette />
              <h3>It asks before it sends</h3>
              <p className="small">
                The question opens in the thread and over the tab itself: the site, the account and exactly what is being sent.
              </p>
            </div>
            <div className="card">
              <TakeOverVignette />
              <h3>Take the wheel any time</h3>
              <p className="small">
                Click in the page and the agent stops mid-step. Give it back and it carries on from what you changed.
              </p>
            </div>
            <div className="card">
              <SignInVignette />
              <h3>It never sees a password</h3>
              <p className="small">
                jaal signs in for it, after Windows Hello, and you choose how long that yes lasts. Codes and passkeys stay
                with you.
              </p>
            </div>
          </div>
        </section>

        <section className="panel" id="vault" data-clock="11:40" data-label="The vault" aria-labelledby="vault-title">
          <div className="split">
            <div>
              <Kicker time="11:40 AM" clock="11:40">
                The vault
              </Kicker>
              <h2 id="vault-title">Agents use your logins. They never see them.</h2>
              <p className="body">
                An agent asks jaal to sign in. jaal fills the page itself, from your saved logins or 1Password, and tells the
                agent one word. You set what fills without asking, per profile and per login.
              </p>
              <ul className="keys" data-wide>
                <li>
                  <kbd>Once</kbd>
                  <span>one sign-in, within five minutes</span>
                </li>
                <li>
                  <kbd>This thread</kbd>
                  <span>until the thread ends, two hours at most</span>
                </li>
                <li>
                  <kbd>Always here</kbd>
                  <span>one site and account, until 30 days go by unused</span>
                </li>
              </ul>
              <p className="small vault-note">Every yes goes through Windows Hello, and every fill is kept in a 30-day log.</p>
            </div>
            <div className="well">
              <VaultDemo />
            </div>
          </div>
        </section>

        <section className="panel" id="threads" data-clock="13:30" data-label="Threads" aria-labelledby="threads-title">
          <div className="split">
            <div>
              <Kicker time="1:30 PM" clock="13:30">
                Threads
              </Kicker>
              <h2 id="threads-title">One box for where to go and what to get done.</h2>
              <p className="body">
                Type a site and it opens. Type the name of a tab or a thread and you are there. Type a question and it becomes
                a thread: an agent that sits in the sidebar beside your tabs.
              </p>
              <ul className="keys">
                <li>
                  <kbd>Ctrl T</kbd>
                  <span>opens the box over any page</span>
                </li>
                <li>
                  <kbd>Ctrl ↵</kbd>
                  <span>turns what you typed into a thread</span>
                </li>
                <li>
                  <kbd>!yt</kbd>
                  <span>searches one site directly</span>
                </li>
              </ul>
            </div>
            <div className="well">
              <ComposerDemo />
            </div>
          </div>
          <div className="center sub-block">
            <h3 className="h3-big">A thread is a page you can read.</h3>
            <p className="body">
              The question, each step the agent took, and an answer with its sources. The tabs it opened sit under the thread in
              your sidebar. Hand it more with <kbd>@</kbd>, and pick any model on your ChatGPT or Claude plan.
            </p>
          </div>
          <ThreadDemo />
          <p className="hint">Press the model button to change the model and how hard it thinks.</p>
        </section>

        <section className="panel" id="rewind" data-clock="15:40" data-label="Rewind" aria-labelledby="rewind-title">
          <div className="center">
            <Kicker time="3:40 PM" clock="15:40">
              Rewind
            </Kicker>
            <h2 id="rewind-title">Drag back to any minute of your day.</h2>
            <p className="body">
              Rewind keeps the pages you saw and the tabs you had open, on this computer only. Search it, ask about it, or
              reopen a whole afternoon in one folder.
            </p>
          </div>
          <RewindDemo />
          <p className="hint">Drag the timeline, or use the arrow keys.</p>
        </section>

        <section className="panel" id="browser" data-clock="19:30" data-label="The browser" aria-labelledby="browser-title">
          <div className="center">
            <Kicker time="7:30 PM" clock="19:30">
              The browser underneath
            </Kicker>
            <h2 id="browser-title">Fast and quiet, with the AI on or off.</h2>
          </div>
          <div className="tiles">
            <div className="tile" data-wide>
              <dl className="numbers">
                {NUMBERS.map(([value, label]) => (
                  <div key={value}>
                    <dt>{value}</dt>
                    <dd>{label}</dd>
                  </div>
                ))}
              </dl>
              <p className="footnote">
                Medians of 5 runs, measured in November 2026 on development builds. Against Helium: 524 MB and 674 MB on a Mac.
                jaal isn&apos;t finished, so these will change.
              </p>
            </div>
            <div className="tile">
              <AiSwitchTile />
              <h3>The AI is one switch</h3>
              <p className="small">Off means gone: no thread rows, no greyed-out buttons, no process running behind them.</p>
            </div>
            <div className="tile">
              <SpacesTile />
              <h3>A space for each part of your life</h3>
              <p className="small">School, work, a trip. Each keeps its own tabs, folders and color.</p>
            </div>
            <div className="tile">
              <ul className="chips">
                {["History", "Archive", "Rewind", "Later", "Downloads"].map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
              <h3>A closed tab isn&apos;t a lost tab</h3>
              <p className="small">Tabs you close or stop using wait in the Library, next to your history and downloads.</p>
            </div>
            <div className="tile">
              <div className="logos" aria-hidden="true">
                {["1password.com.png", "notion.so.png", "figma.com.png", "github.com.png"].map((file) => (
                  <span key={file}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- tiny icons, as in components/Kit.tsx */}
                    <img src={`/fav/${file}`} width={22} height={22} alt="" loading="lazy" />
                  </span>
                ))}
              </div>
              <h3>Every Chrome extension</h3>
              <p className="small">
                jaal is built on Chromium and installs from the Chrome Web Store. On first run it imports from Chrome, Arc, Zen
                or Firefox.
              </p>
            </div>
          </div>
        </section>

        <section
          className="panel"
          id="agents"
          data-tone="dark"
          data-clock="21:20"
          data-label="For coding agents"
          aria-labelledby="agents-title"
        >
          <div className="split">
            <div>
              <Kicker time="9:20 PM" clock="21:20">
                For coding agents
              </Kicker>
              <h2 id="agents-title">Your coding agent gets a real browser.</h2>
              <p className="body">
                Claude Code and Codex drive jaal with one command, or over MCP. They hand jaal a whole task or run a script
                against their own tabs, in a separate profile with its own cookies. A key you give them can be typed into a
                page, and never read back.
              </p>
              <div className="installs">
                <code className="install">jaal skills install --target claude-code</code>
                <code className="install">claude mcp add --scope user jaal -- jaal mcp</code>
              </div>
              <PairingCard />
            </div>
            <div className="agents-side">
              <TerminalDemo />
              <div className="agents-groups">
                <OutsideGroups />
                <p className="small">
                  Each outside session is one group in your sidebar. The conversation stays in the app you started it from, and
                  anything that needs your OK asks over the tab.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="panel questions" id="questions" data-clock="22:30" data-label="Questions" aria-labelledby="questions-title">
          <h2 id="questions-title">Questions</h2>
          {QUESTIONS.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>

        <section className="closing" id="join" data-clock="23:30" data-label="Good night" aria-labelledby="join-title">
          <div className="closing-words">
            <h2 id="join-title">Start tomorrow with less to do.</h2>
            <p className="lede">Leave your email. You get one message, when there is a build for your computer.</p>
            <div style={{ width: "100%" }}>
              <WaitlistForm tone="onNight" align="center" />
            </div>
          </div>
          <footer className="footer">
            <Wordmark line="#ff8a5c" dots="#ffd9c2" />
            <span>A browser for Windows and Mac.</span>
            <a href="https://github.com/jaal-browser/jaal">Source on GitHub</a>
          </footer>
        </section>
      </main>
      <DayRail />
    </>
  );
}

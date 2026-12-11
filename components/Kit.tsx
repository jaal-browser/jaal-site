import type { CSSProperties, ReactNode } from "react";

// Parts of the jaal window, drawn in HTML from the app's own design (the tokens and sizes in
// app/kit.css come from the jaal repo's design kit). Every demo on the page is built from these.

// Lucide's drawings (ISC license) are 24 units wide. This file's icons are 16, so they are scaled,
// with a line weight that comes out at the same 1.5.
const lucide = (d: string) => (
  <g transform="scale(.6667)" strokeWidth="2.25">
    <path d={d} />
  </g>
);

const ICONS = {
  side: (
    <>
      <rect x="2" y="3" width="12" height="10" rx="2.2" />
      <path d="M6.2 3v10" />
    </>
  ),
  back: <path d="M9.8 3.5 5.3 8l4.5 4.5" />,
  fwd: <path d="M6.2 3.5 10.7 8l-4.5 4.5" />,
  reload: <path d="M12.6 8.4A4.7 4.7 0 1 1 11.2 4.6M12.4 2.6v2.6H9.8" />,
  plus: <path d="M8 3.2v9.6M3.2 8h9.6" />,
  library: (
    <>
      <rect x="2.4" y="3" width="3" height="10" rx=".9" />
      <rect x="6.4" y="3" width="3" height="10" rx=".9" />
      <path d="m9.2 4.7 2.2-.6c.4-.1.8.1.9.5l2 7.3c.1.4-.1.8-.5.9l-2.2.6c-.4.1-.8-.1-.9-.5l-2-7.3c-.1-.4.1-.8.5-.9z" />
    </>
  ),
  search: (
    <>
      <circle cx="7.2" cy="7.2" r="4.3" />
      <path d="m10.4 10.4 3 3" />
    </>
  ),
  x: <path d="m4.6 4.6 6.8 6.8M11.4 4.6l-6.8 6.8" />,
  chevd: <path d="M4 6.4 8 10.4l4-4" />,
  check: <path d="m3.6 8.4 2.8 2.8 6-6.4" />,
  hand: lucide(
    "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",
  ),
  stop: <rect x="4.2" y="4.2" width="7.6" height="7.6" rx="2" fill="currentColor" stroke="none" />,
  broom: lucide(
    "M16 22l-1-4M19 13.99a1 1 0 0 0 1-1V12a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v.99a1 1 0 0 0 1 1M5 14h14l1.973 6.767A1 1 0 0 1 20 22H4a1 1 0 0 1-.973-1.233zM8 22l1-4",
  ),
  trash: lucide("M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6"),
  undo: <path d="M5.4 3.6 2.6 6.4l2.8 2.8M2.8 6.4h6.4a3.8 3.8 0 0 1 0 7.6H7" />,
  spark: (
    <path d="M8 2.4c.4 2.8 1.6 4 4.4 4.4-2.8.4-4 1.6-4.4 4.4-.4-2.8-1.6-4-4.4-4.4 2.8-.4 4-1.6 4.4-4.4zM12.6 10.6c.2 1.1.6 1.6 1.6 1.8-1 .2-1.4.6-1.6 1.6-.2-1-.6-1.4-1.6-1.6 1-.2 1.4-.7 1.6-1.8z" />
  ),
  lock: (
    <>
      <rect x="3.8" y="7" width="8.4" height="6.2" rx="1.6" />
      <path d="M5.7 7V5.5a2.3 2.3 0 0 1 4.6 0V7" />
    </>
  ),
  face: (
    <path d="M2.6 5.4V4c0-.8.6-1.4 1.4-1.4h1.4M10.6 2.6H12c.8 0 1.4.6 1.4 1.4v1.4M13.4 10.6V12c0 .8-.6 1.4-1.4 1.4h-1.4M5.4 13.4H4c-.8 0-1.4-.6-1.4-1.4v-1.4M6 6.4v.8M10 6.4v.8M8 6.6v2.2h-.6M6.2 10.6c1 .8 2.6.8 3.6 0" />
  ),
  pause: <path d="M5.6 3.8v8.4M10.4 3.8v8.4" />,
  play: <path d="M5.2 3.6c0-.5.5-.8 1-.5l6.2 4.3c.4.3.4.9 0 1.2l-6.2 4.3c-.5.3-1 0-1-.5z" />,
  arrow: <path d="M3.4 8h9.2M9 4.4 12.6 8 9 11.6" />,
  sort: <path d="M2.8 4.2h6.4M2.8 8h4.4M2.8 11.8h2.6M11.4 3.6v8.8M9.4 10.4l2 2 2-2" />,
  more: (
    <>
      <circle cx="3.8" cy="8" r=".6" />
      <circle cx="8" cy="8" r=".6" />
      <circle cx="12.2" cy="8" r=".6" />
    </>
  ),
  clock: (
    <>
      <circle cx="8" cy="8" r="5.6" />
      <path d="M8 5v3.2l2 1.3" />
    </>
  ),
  shield: <path d="M8 2.5 3.6 4.2v3.5c0 2.9 1.8 4.8 4.4 5.8 2.6-1 4.4-2.9 4.4-5.8V4.2z" />,
  plug: <path d="M6 2.6v3M10 2.6v3M4.4 5.6h7.2v2.2a3.6 3.6 0 0 1-7.2 0zM8 11.4v2.2" />,
  chevr: <path d="M6.4 4 10.4 8l-4 4" />,
  eye: (
    <>
      <path d="M1.8 8s2.2-4.2 6.2-4.2S14.2 8 14.2 8s-2.2 4.2-6.2 4.2S1.8 8 1.8 8z" />
      <circle cx="8" cy="8" r="1.9" />
    </>
  ),
  key: (
    <>
      <circle cx="5.2" cy="10.8" r="2.6" />
      <path d="m7.1 8.9 5.5-5.5M10.4 5.6l1.8 1.8" />
    </>
  ),
  send: <path d="M8 12.6V3.6M4.2 7.2 8 3.4l3.8 3.8" />,
  bot: (
    <>
      <rect x="2.8" y="5.6" width="10.4" height="7.2" rx="2" />
      <path d="M8 5.6V3.4M6 8.6v1.2M10 8.6v1.2" />
    </>
  ),
} as const;

export type IconName = keyof typeof ICONS | "thread";

// The mark for an agent's thread: a spool with a loose end. It is drawn at 24 units and heavier
// than the line icons, because at 16 to 18 px thin wraps blur into a stack of bars.
function ThreadMark() {
  return (
    <svg className="j-ic j-tm" viewBox="0 0 24 24" aria-hidden="true">
      <rect className="tm-b" x="6.7" y="6" width="8.6" height="12" />
      <rect className="tm-a" x="4.3" y="2.6" width="13.4" height="4.2" rx="1.7" />
      <rect className="tm-a" x="4.3" y="17.2" width="13.4" height="4.2" rx="1.7" />
      <path className="tm-l" strokeWidth="2" strokeLinecap="butt" d="M6.7 10.6l8.6-2M6.7 14.8l8.6-2" />
      <path className="tm-l" strokeWidth="1.9" d="M15.3 13c3.6 0 5.9 1.6 5.9 4.1 0 1.8-1.2 3-2.9 3.3" />
    </svg>
  );
}

export function Icon({ name, className }: { name: IconName; className?: string }) {
  if (name === "thread") return <ThreadMark />;
  return (
    <svg className={`j-ic ${className ?? ""}`} viewBox="0 0 16 16" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

export function FolderIcon({ open }: { open?: boolean }) {
  return (
    <svg className="j-ic j-folder-ic" viewBox="0 0 16 16" aria-hidden="true">
      {open ? (
        <>
          <path d="M1.5 4c0-.9.7-1.5 1.5-1.5h3.1c.4 0 .8.2 1.1.5l.9 1h4.9c.8 0 1.5.7 1.5 1.5V7H1.5z" fillOpacity=".75" />
          <path d="M1.5 4v8.1c0 .8.7 1.5 1.5 1.5h9.8c.7 0 1.2-.4 1.4-1l1.4-4.3c.2-.6-.3-1.3-1-1.3H4.4c-.6 0-1.2.4-1.4 1L1.5 12" />
        </>
      ) : (
        <path d="M1.5 4c0-.9.7-1.5 1.5-1.5h3.1c.4 0 .8.2 1.1.5l.9 1h4.9c.8 0 1.5.7 1.5 1.5v6.6c0 .8-.7 1.5-1.5 1.5H3c-.8 0-1.5-.7-1.5-1.5z" />
      )}
    </svg>
  );
}

// Real site icons, saved in public/fav. The two made-up sites in the demos get a drawn one.
const FAVS = {
  gh: "github.com.png",
  yt: "youtube.com.png",
  figma: "figma.com.png",
  linear: "linear.app.jpg",
  vercel: "vercel.com.png",
  notion: "notion.so.png",
  gmail: "mail.google.com.png",
  cal: "calendar.google.com.png",
  reddit: "reddit.com.png",
  wiki: "wikipedia.org.png",
  so: "stackoverflow.com.png",
  mdn: "developer.mozilla.org.png",
  arxiv: "arxiv.org.png",
  airbnb: "airbnb.com.png",
  claude: "claude.ai.png",
  chatgpt: "chatgpt.com.png",
  google: "google.com.png",
  maps: "maps.google.com.png",
  rust: "rust-lang.org.png",
  npm: "npmjs.com.png",
  nyt: "nytimes.com.png",
  verge: "theverge.com.png",
  onepassword: "1password.com.png",
  bun: "bun.sh.png",
  spotify: "spotify.com.png",
  netflix: "netflix.com.png",
  cloudflare: "cloudflare.com.png",
  stripe: "stripe.com.png",
  discord: "discord.com.png",
} as const;

export type FavName = keyof typeof FAVS | "olin" | "tally";

export function Fav({ site, size = 16 }: { site: FavName; size?: number }) {
  if (site === "olin") {
    return (
      <svg className="j-fv" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <rect width="16" height="16" rx="3.6" fill="#1f5c4a" />
        <path d="M8 5.3C7 4.5 5.6 4.2 4 4.4v6.6c1.6-.2 3 .1 4 .9 1-.8 2.4-1.1 4-.9V4.4c-1.6-.2-3 .1-4 .9z" fill="#fff" />
        <path d="M8 5.3v6.6" stroke="#1f5c4a" strokeWidth=".9" />
      </svg>
    );
  }
  if (site === "tally") {
    return (
      <svg className="j-fv" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <rect width="16" height="16" rx="3.6" fill="#2f9e6e" />
        <path
          d="M5 10.4c.6.8 1.6 1.2 3 1.2 1.6 0 2.8-.7 2.8-1.9 0-2.6-5.4-1.4-5.4-3.9 0-1.1 1-1.9 2.6-1.9 1.2 0 2.1.4 2.6 1.1"
          fill="none"
          stroke="#fff"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 16px icons; the image optimizer would cost more than they weigh.
    <img className="j-fv" src={`/fav/${FAVS[site]}`} width={size} height={size} alt="" loading="lazy" decoding="async" draggable={false} />
  );
}

/** The agent's cursor, tagged with the model that is driving. */
export function AgentCursor({ name }: { name: string }) {
  return (
    <>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M3.5 2.5 16 9.2l-5.6 1.6-2.6 5.2z" fill="var(--accent)" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span>{name}</span>
    </>
  );
}

export function UserCursor({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3 2v12.2l3.3-3 2 4.6 2-.9-2-4.5h4.5z" fill="#111" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

// Space icons are line icons in the same weight as the rest of the window's, with no fills or
// color of their own. As in Arc and Zen, the space you are in is the dark one and the others sit back.
const SPACE_ART = {
  book: <path d="M8 4.5C6.7 3.6 4.9 3.3 2.7 3.5v8.3c2.2-.2 4 .1 5.3 1 1.3-.9 3.1-1.2 5.3-1V3.5c-2.2-.2-4 .1-5.3 1zM8 4.5v8.3" />,
  terminal: <path d="M3.2 4.4 7 8l-3.8 3.6M8.8 11.8h4" />,
  home: <path d="M2.7 7.3 8 2.9l5.3 4.4v4.9c0 .6-.5 1.1-1.1 1.1H3.8c-.6 0-1.1-.5-1.1-1.1zM6.4 13.3V9.7h3.2v3.6" />,
  briefcase: (
    <>
      <rect x="2.3" y="5" width="11.4" height="8.2" rx="1.9" />
      <path d="M5.8 5v-.7c0-.7.6-1.3 1.3-1.3h1.8c.7 0 1.3.6 1.3 1.3V5M2.3 8.7h11.4" />
    </>
  ),
} as const;

export type Space = { name: string; hue: number; icon: keyof typeof SPACE_ART };

export const SPACES: Space[] = [
  { name: "School", hue: 42, icon: "book" },
  { name: "Dev", hue: 250, icon: "terminal" },
  { name: "Personal", hue: 155, icon: "home" },
  { name: "Work", hue: 300, icon: "briefcase" },
];

export function SpaceIcon({ space, size = 16 }: { space: Space; size?: number }) {
  return (
    <svg className="j-ic j-spi" style={{ width: size, height: size }} viewBox="0 0 16 16" aria-hidden="true">
      {SPACE_ART[space.icon]}
    </svg>
  );
}

/** The glow round a page while an agent drives it. kit.css draws it and makes it breathe. */
export function AgentGlow() {
  return <i className="j-glow" aria-hidden="true" />;
}

export function SideTop() {
  return (
    <div className="j-top">
      <span className="j-ib">
        <Icon name="side" />
      </span>
      <span className="j-ib">
        <Icon name="back" />
      </span>
      <span className="j-ib j-off">
        <Icon name="fwd" />
      </span>
      <span className="j-ib">
        <Icon name="reload" />
      </span>
      <span className="j-grow" />
      <span className="j-wb">
        <svg viewBox="0 0 10 10">
          <path d="M1 5h8" />
        </svg>
      </span>
      <span className="j-wb">
        <svg viewBox="0 0 10 10">
          <rect x="1.5" y="1.5" width="7" height="7" rx="1" />
        </svg>
      </span>
      <span className="j-wb">
        <svg viewBox="0 0 10 10">
          <path d="m1.5 1.5 7 7M8.5 1.5l-7 7" />
        </svg>
      </span>
    </div>
  );
}

export function SideFoot({ active = 0, badge, children }: { active?: number; badge?: { space: number; text: string }; children?: ReactNode }) {
  return (
    <div className="j-foot">
      <span className="j-ib">
        <Icon name="library" />
      </span>
      <span className="j-grow" />
      <span className="j-spaces">
        {SPACES.map((space, index) => (
          <span key={space.name} className={`j-sp ${index === active ? "j-on" : ""}`} style={{ "--sh": space.hue } as CSSProperties}>
            <SpaceIcon space={space} />
            {badge?.space === index ? <b>{badge.text}</b> : null}
          </span>
        ))}
      </span>
      <span className="j-grow" />
      <span className="j-ib">
        <Icon name="plus" />
      </span>
      {children}
    </div>
  );
}

const FAVORITE_TILES: FavName[] = ["gh", "vercel", "gmail", "cal", "linear", "notion"];

export function Favorites({ count = 6 }: { count?: number }) {
  return (
    <div className="j-favs">
      {FAVORITE_TILES.slice(0, count).map((site) => (
        <span key={site} className="j-tile">
          <Fav site={site} size={20} />
        </span>
      ))}
    </div>
  );
}

export function TabRow({ fav, title, on, tail, mark }: { fav: FavName; title: string; on?: boolean; tail?: string; mark?: "driving" | "held" }) {
  return (
    <div className={`j-row ${on ? "j-on" : ""}`}>
      <span className="j-fvw">
        <Fav site={fav} />
        {mark ? <i className={mark === "driving" ? "j-pulse" : "j-held"} /> : null}
      </span>
      <span className="j-t">{title}</span>
      {tail ? <span className="j-tail">{tail}</span> : null}
    </div>
  );
}

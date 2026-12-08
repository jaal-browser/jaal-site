# jaal's website

The landing page and waitlist for [jaal](https://github.com/jaal-browser/jaal), a browser with an agent built in. Next.js 16, React 19, plain CSS.

```sh
bun install
bun run dev      # http://localhost:4317
bun run test     # the waitlist store
bun run build && bun run start
```

## How the page works

The page is one day with jaal. Each section has a time (`data-clock` in `app/page.tsx`). Scrolling moves a clock from 8:00 AM to 11:30 PM, the sky behind the page follows it from day to night, and the rail at the bottom shows where in the day you are.

| Where | What lives there |
|---|---|
| `app/page.tsx` | Every section and all the copy |
| `app/globals.css` | The page: sky, panels, type, the rail |
| `app/kit.css` | The jaal window drawings. Every class starts with `j-` or a demo's prefix and sits under `.j` |
| `components/DaySky.tsx`, `lib/sky.ts` | The dithered sky, a WebGL 2 shader, and its colors for each time of day. Without WebGL it shows a CSS gradient |
| `lib/day.ts` | Reads the sections' times and turns scroll position into a time of day |
| `components/DayRail.tsx` | The rail at the bottom |
| `components/Kit.tsx` | Parts every drawing shares: icons, site icons, the sidebar, cursors |
| `components/AgentDemo.tsx` | The hero: an agent books a study room and stops at the Reserve button for approval |
| `components/Demos.tsx` | Clean up, the three browser-use cards, the address bar you can type in, the terminal |
| `components/RewindDemo.tsx` | The timeline you can drag |
| `components/Stage.tsx` | Scales a fixed-size drawing to the width it is given |

The demos are drawn in HTML from the app's design, not screenshots. They run only while on screen and hold still when the visitor asks for reduced motion.

## Where signups go

`lib/waitlist.ts` stores one record per email (`email`, `joinedAt`, and `platform` once they answer).

- On your computer they go to `data/waitlist.jsonl`, one JSON object a line. `WAITLIST_FILE` moves the file.
- On Vercel they go to a private Blob store, one file per signup at `waitlist/<hash of the email>.json` (`lib/waitlist-blob.ts`). The site uses it when `BLOB_READ_WRITE_TOKEN` is set, which Vercel does when a Blob store is connected to the project.

`data/` and `.env*` are gitignored. They hold real people's addresses and the store's token.

## Checks

```sh
bun run test
bunx tsc --noEmit
npx @kausthubh/critly check http://localhost:4317/   # design check, against the running page
```

The look is written down in `.critly/direction.md`.

The hand, broom, trash and space icons are from [Lucide](https://lucide.dev) (ISC license).

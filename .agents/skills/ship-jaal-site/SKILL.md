---
name: ship-jaal-site
description: Take merged work on jaal's website to production (Convex functions, then the site on Vercel) and check it. Use only when the developer says ship, deploy, release or make it live.
---

# Ship jaal-site

Production is two things. The site is the Vercel project `jaal-site` (team `kausthubh-coders-projects`), live at https://jaal-site.vercel.app. The waitlist is the Convex project `jaal-site` (team `kausthubh-nandimandalam`), production deployment `proper-dalmatian-80`.

Nothing deploys on push. Vercel's GitHub app has no access to the `jaal-browser` org, so `vercel git connect` fails. Deploy by hand, in this order.

## 1. Ready

- The work is merged to `main` through a PR, and the checkout is on `main`, clean, and equal to `origin/main`.
- `bunx tsc --noEmit`, `bun run test` and `bun run build` pass.
- `git log <last deployed commit>..HEAD --stat` shows what is going out. If nothing under `convex/` changed, skip step 2.

## 2. Convex, before the site

From the laptop checkout (`dev\jaal-site`), where the Convex CLI is signed in:

```sh
npx convex deploy -y
```

It prints the production URL. It must be `https://proper-dalmatian-80.convex.cloud`. A schema change that existing rows don't fit fails here; make the field optional first.

## 3. The site

The Vercel CLI is signed in on the Mac mini, not on the laptop. Its checkout is `~/dev/jaal-site`, already linked to the project.

```sh
ssh dabot@mac-mini 'export PATH="/opt/homebrew/bin:/opt/homebrew/opt/node@22/bin:$PATH"; cd ~/dev/jaal-site && git pull --ff-only && npx --yes vercel deploy --prod --yes'
```

Run it in the background and wait for `Aliased https://jaal-site.vercel.app`.

## 4. Check production

- `curl -s -o /dev/null -w "%{http_code}" https://jaal-site.vercel.app/` answers 200.
- Open the page and look at what changed.
- Only when the waitlist code or its variables changed, test a signup: join with a made-up `@example.com` address, see "You're on the list", and find the row with `npx convex data signups --prod`. Then remove that row in the Convex dashboard. Never clear the table: it holds real people's addresses.

## Variables

| Variable | Where | Note |
|---|---|---|
| `CONVEX_URL` | Vercel, Production | The Convex production URL |
| `WAITLIST_KEY` | Vercel, Production, and Convex production | The two must match. Change both together: `npx convex env set WAITLIST_KEY <value> --prod`, then `vercel env rm` and `vercel env add` on the Mac, then redeploy the site |

## Roll back

- Site: `npx vercel rollback` on the Mac, or promote the previous deployment in the Vercel dashboard.
- Convex: check out the previous commit and run `npx convex deploy -y` again.

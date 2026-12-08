import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import type { Platform } from "./waitlist";

// On Vercel the disk is read-only, so signups go to Convex (convex/waitlist.ts). The site's server
// is the only caller: it sends WAITLIST_KEY with each write, and Convex refuses a write without it.

export function convexUrl(): string | undefined {
  return process.env.CONVEX_URL ?? process.env.NEXT_PUBLIC_CONVEX_URL;
}

function connect(): { client: ConvexHttpClient; key: string } {
  const url = convexUrl();
  const key = process.env.WAITLIST_KEY;
  if (!url || !key) throw new Error("waitlist: CONVEX_URL and WAITLIST_KEY must both be set");
  return { client: new ConvexHttpClient(url), key };
}

export async function joinConvex(email: string, now: Date): Promise<"joined" | "already"> {
  const { client, key } = connect();
  return client.mutation(api.waitlist.join, { key, email, joinedAt: now.toISOString() });
}

export async function setPlatformConvex(email: string, platform: Platform): Promise<boolean> {
  const { client, key } = connect();
  return client.mutation(api.waitlist.setPlatform, { key, email, platform });
}

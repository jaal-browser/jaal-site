import { createHash } from "node:crypto";
import { get, put } from "@vercel/blob";
import type { Entry, Platform } from "./waitlist";

// On Vercel the disk is read-only, so signups go to a private Blob store instead of the file:
// one small JSON object per person. The path is a hash of the address, so the same address
// always lands on the same object and nobody can list addresses from the paths.

const pathFor = (email: string) => `waitlist/${createHash("sha256").update(email).digest("hex")}.json`;

async function read(email: string): Promise<Entry | null> {
  // The CDN copy can be a few seconds old; the platform answer follows the signup by less.
  const found = await get(pathFor(email), { access: "private", useCache: false });
  if (!found || found.statusCode !== 200) return null;
  return JSON.parse(await new Response(found.stream).text()) as Entry;
}

async function write(entry: Entry): Promise<void> {
  await put(pathFor(entry.email), JSON.stringify(entry), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

export async function joinBlob(email: string, now: Date): Promise<"joined" | "already"> {
  if (await read(email)) return "already";
  await write({ email, joinedAt: now.toISOString() });
  return "joined";
}

export async function setPlatformBlob(email: string, platform: Platform): Promise<boolean> {
  const entry = await read(email);
  if (!entry) return false;
  await write({ ...entry, platform });
  return true;
}

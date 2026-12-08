import { v } from "convex/values";
import { mutation, type MutationCtx } from "./_generated/server";

// The waitlist. Only the site's server may write to it: every call carries WAITLIST_KEY, which is
// set on this deployment and on the site, and never reaches a browser. Nothing here reads the
// list back out, so the addresses can only be seen in the Convex dashboard.

function requireSiteKey(key: string): void {
  const expected = process.env.WAITLIST_KEY;
  if (!expected || key !== expected) throw new Error("waitlist: wrong or missing key");
}

function findSignup(ctx: MutationCtx, email: string) {
  return ctx.db
    .query("signups")
    .withIndex("by_email", (q) => q.eq("email", email))
    .unique();
}

/** Adds an email the site has already trimmed and lowercased. "already" means nothing changed. */
export const join = mutation({
  args: { key: v.string(), email: v.string(), joinedAt: v.string() },
  returns: v.union(v.literal("joined"), v.literal("already")),
  handler: async (ctx, { key, email, joinedAt }) => {
    requireSiteKey(key);
    if (await findSignup(ctx, email)) return "already" as const;
    await ctx.db.insert("signups", { email, joinedAt });
    return "joined" as const;
  },
});

/** Records which computer someone on the list uses. False when the email isn't on it. */
export const setPlatform = mutation({
  args: { key: v.string(), email: v.string(), platform: v.union(v.literal("windows"), v.literal("mac")) },
  returns: v.boolean(),
  handler: async (ctx, { key, email, platform }) => {
    requireSiteKey(key);
    const signup = await findSignup(ctx, email);
    if (!signup) return false;
    await ctx.db.patch(signup._id, { platform });
    return true;
  },
});

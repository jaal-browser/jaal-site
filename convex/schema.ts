import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  signups: defineTable({
    email: v.string(),
    joinedAt: v.string(),
    platform: v.optional(v.union(v.literal("windows"), v.literal("mac"))),
  }).index("by_email", ["email"]),
});

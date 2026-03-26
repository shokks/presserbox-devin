import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const listByClub = query({
  args: { clubId: v.id("clubs") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("rosterEntries")
      .withIndex("by_club", (q) => q.eq("clubId", args.clubId))
      .collect();
  },
});

export const create = mutation({
  args: {
    clubId: v.id("clubs"),
    fullName: v.string(),
    role: v.string(),
    nicknames: v.array(v.string()),
    active: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("rosterEntries", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("rosterEntries"),
    fullName: v.string(),
    role: v.string(),
    nicknames: v.array(v.string()),
    active: v.boolean(),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    await ctx.db.patch(id, fields);
  },
});

export const remove = mutation({
  args: { id: v.id("rosterEntries") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

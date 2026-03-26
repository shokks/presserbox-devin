import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const conferences = await ctx.db.query("pressConferences").order("desc").collect();
    const withClubs = await Promise.all(
      conferences.map(async (conf) => {
        const club = await ctx.db.get(conf.clubId);
        return { ...conf, club };
      })
    );
    return withClubs;
  },
});

export const getById = query({
  args: { id: v.id("pressConferences") },
  handler: async (ctx, args) => {
    const conf = await ctx.db.get(args.id);
    if (!conf) return null;
    const club = await ctx.db.get(conf.clubId);
    return { ...conf, club };
  },
});

export const listByClub = query({
  args: { clubId: v.id("clubs") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("pressConferences")
      .withIndex("by_club", (q) => q.eq("clubId", args.clubId))
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    clubId: v.id("clubs"),
    youtubeUrl: v.string(),
    title: v.string(),
    date: v.string(),
    speakerContext: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("pressConferences", {
      ...args,
      status: "pending",
    });
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("pressConferences"),
    status: v.union(
      v.literal("pending"),
      v.literal("transcribing"),
      v.literal("extracting"),
      v.literal("done"),
      v.literal("error")
    ),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    await ctx.db.patch(id, fields);
  },
});

export const updateTranscript = mutation({
  args: {
    id: v.id("pressConferences"),
    rawTranscriptSegments: v.array(
      v.object({
        start: v.float64(),
        end: v.float64(),
        text: v.string(),
      })
    ),
    detectedLanguage: v.union(
      v.literal("en"),
      v.literal("es"),
      v.literal("ca"),
      v.literal("de"),
      v.literal("fr")
    ),
    status: v.literal("extracting"),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    await ctx.db.patch(id, fields);
  },
});

export const setAudioFileId = mutation({
  args: {
    id: v.id("pressConferences"),
    audioFileId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { audioFileId: args.audioFileId });
  },
});

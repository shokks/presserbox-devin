import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const listByPressConference = query({
  args: { pressConferenceId: v.id("pressConferences") },
  handler: async (ctx, args) => {
    const quotes = await ctx.db
      .query("quotes")
      .withIndex("by_pressConference", (q) =>
        q.eq("pressConferenceId", args.pressConferenceId)
      )
      .collect();
    return quotes.sort((a, b) => a.startTime - b.startTime);
  },
});

export const listByClub = query({
  args: { clubId: v.id("clubs") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("quotes")
      .withIndex("by_club", (q) => q.eq("clubId", args.clubId))
      .order("desc")
      .collect();
  },
});

export const listLatest = query({
  args: { limit: v.optional(v.float64()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 6;
    const quotes = await ctx.db.query("quotes").order("desc").take(limit);
    const withDetails = await Promise.all(
      quotes.map(async (quote) => {
        const club = await ctx.db.get(quote.clubId);
        const conf = await ctx.db.get(quote.pressConferenceId);
        return { ...quote, club, pressConference: conf };
      })
    );
    return withDetails;
  },
});

export const search = query({
  args: {
    searchText: v.string(),
    clubId: v.optional(v.id("clubs")),
  },
  handler: async (ctx, args) => {
    if (!args.searchText.trim()) {
      let q = ctx.db.query("quotes").order("desc");
      const quotes = await q.take(50);
      const withDetails = await Promise.all(
        quotes.map(async (quote) => {
          const club = await ctx.db.get(quote.clubId);
          const conf = await ctx.db.get(quote.pressConferenceId);
          return { ...quote, club, pressConference: conf };
        })
      );
      if (args.clubId) {
        return withDetails.filter((q) => q.clubId === args.clubId);
      }
      return withDetails;
    }
    let searchQuery = ctx.db
      .query("quotes")
      .withSearchIndex("search_quotes", (q) => {
        let sq = q.search("text", args.searchText);
        if (args.clubId) {
          sq = sq.eq("clubId", args.clubId);
        }
        return sq;
      });
    const quotes = await searchQuery.take(50);
    const withDetails = await Promise.all(
      quotes.map(async (quote) => {
        const club = await ctx.db.get(quote.clubId);
        const conf = await ctx.db.get(quote.pressConferenceId);
        return { ...quote, club, pressConference: conf };
      })
    );
    return withDetails;
  },
});

export const listAll = query({
  args: {
    clubId: v.optional(v.id("clubs")),
    tag: v.optional(v.string()),
    language: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let quotes;
    if (args.clubId) {
      quotes = await ctx.db
        .query("quotes")
        .withIndex("by_club", (q) => q.eq("clubId", args.clubId!))
        .order("desc")
        .take(100);
    } else {
      quotes = await ctx.db.query("quotes").order("desc").take(100);
    }

    if (args.tag) {
      quotes = quotes.filter((q) => q.tags.includes(args.tag!));
    }
    if (args.language) {
      quotes = quotes.filter((q) => q.originalLanguage === args.language);
    }

    const withDetails = await Promise.all(
      quotes.map(async (quote) => {
        const club = await ctx.db.get(quote.clubId);
        const conf = await ctx.db.get(quote.pressConferenceId);
        return { ...quote, club, pressConference: conf };
      })
    );
    return withDetails;
  },
});

export const createMany = mutation({
  args: {
    quotes: v.array(
      v.object({
        pressConferenceId: v.id("pressConferences"),
        clubId: v.id("clubs"),
        speakerName: v.string(),
        text: v.string(),
        textOriginal: v.string(),
        originalLanguage: v.union(
          v.literal("en"),
          v.literal("es"),
          v.literal("ca"),
          v.literal("de"),
          v.literal("fr")
        ),
        context: v.string(),
        tags: v.array(v.string()),
        startTime: v.float64(),
        endTime: v.float64(),
      })
    ),
  },
  handler: async (ctx, args) => {
    for (const quote of args.quotes) {
      await ctx.db.insert("quotes", quote);
    }
  },
});

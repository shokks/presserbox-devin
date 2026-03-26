import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const languageValidator = v.union(
  v.literal("en"),
  v.literal("es"),
  v.literal("ca"),
  v.literal("de"),
  v.literal("fr")
);

export default defineSchema({
  ...authTables,

  clubs: defineTable({
    name: v.string(),
    slug: v.string(),
    league: v.string(),
    logoUrl: v.optional(v.string()),
  }).index("by_slug", ["slug"]),

  rosterEntries: defineTable({
    clubId: v.id("clubs"),
    fullName: v.string(),
    role: v.string(),
    nicknames: v.array(v.string()),
    active: v.boolean(),
  }).index("by_club", ["clubId"]),

  pressConferences: defineTable({
    clubId: v.id("clubs"),
    youtubeUrl: v.string(),
    title: v.string(),
    date: v.string(),
    detectedLanguage: v.optional(languageValidator),
    status: v.union(
      v.literal("pending"),
      v.literal("transcribing"),
      v.literal("extracting"),
      v.literal("done"),
      v.literal("error")
    ),
    errorMessage: v.optional(v.string()),
    rawTranscriptSegments: v.optional(
      v.array(
        v.object({
          start: v.float64(),
          end: v.float64(),
          text: v.string(),
        })
      )
    ),
    speakerContext: v.string(),
    audioFileId: v.optional(v.id("_storage")),
  })
    .index("by_club", ["clubId"])
    .index("by_status", ["status"]),

  quotes: defineTable({
    pressConferenceId: v.id("pressConferences"),
    clubId: v.id("clubs"),
    speakerName: v.string(),
    text: v.string(),
    textOriginal: v.string(),
    originalLanguage: languageValidator,
    context: v.string(),
    tags: v.array(v.string()),
    startTime: v.float64(),
    endTime: v.float64(),
  })
    .index("by_pressConference", ["pressConferenceId"])
    .index("by_club", ["clubId"])
    .index("by_speaker", ["speakerName"])
    .searchIndex("search_quotes", {
      searchField: "text",
      filterFields: ["clubId", "speakerName", "tags"],
    }),
});

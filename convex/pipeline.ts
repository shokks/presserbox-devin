"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";

export const processConference = action({
  args: { conferenceId: v.id("pressConferences") },
  handler: async (ctx, args) => {
    const conference = await ctx.runQuery(api.pressConferences.getById, {
      id: args.conferenceId,
    });
    if (!conference) throw new Error("Conference not found");

    try {
      // Step A: Download audio from YouTube
      await ctx.runMutation(api.pressConferences.updateStatus, {
        id: args.conferenceId,
        status: "transcribing",
      });

      const audioBuffer = await downloadAudio(conference.youtubeUrl);
      const blob = new Blob([audioBuffer], { type: "audio/mp4" });
      const storageId = await ctx.storage.store(blob);
      await ctx.runMutation(api.pressConferences.setAudioFileId, {
        id: args.conferenceId,
        audioFileId: storageId,
      });

      // Step B: Transcribe with Voxtral
      const audioUrl = await ctx.storage.getUrl(storageId);
      if (!audioUrl) throw new Error("Failed to get audio URL");

      const transcription = await transcribeWithVoxtral(audioUrl);
      const segments = transcription.segments;
      const detectedLanguage = transcription.language;

      await ctx.runMutation(api.pressConferences.updateTranscript, {
        id: args.conferenceId,
        rawTranscriptSegments: segments,
        detectedLanguage,
        status: "extracting",
      });

      // Step C: Extract quotes with Claude
      const roster = await ctx.runQuery(api.roster.listByClub, {
        clubId: conference.clubId,
      });

      const quotes = await extractQuotesWithClaude(
        segments,
        roster,
        conference.speakerContext,
        detectedLanguage
      );

      const quoteDocs = quotes.map(
        (q: {
          speakerName: string;
          text: string;
          textOriginal: string;
          originalLanguage: "en" | "es" | "ca" | "de" | "fr";
          context: string;
          tags: string[];
          startTime: number;
          endTime: number;
        }) => ({
          pressConferenceId: args.conferenceId,
          clubId: conference.clubId,
          speakerName: q.speakerName,
          text: q.text,
          textOriginal: q.textOriginal,
          originalLanguage: q.originalLanguage,
          context: q.context,
          tags: q.tags,
          startTime: q.startTime,
          endTime: q.endTime,
        })
      );

      await ctx.runMutation(api.quotes.createMany, { quotes: quoteDocs });

      // Step D: Mark as done
      await ctx.runMutation(api.pressConferences.updateStatus, {
        id: args.conferenceId,
        status: "done",
      });
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      await ctx.runMutation(api.pressConferences.updateStatus, {
        id: args.conferenceId,
        status: "error",
        errorMessage,
      });
    }
  },
});

async function downloadAudio(youtubeUrl: string): Promise<ArrayBuffer> {
  const ytdl = await import("@distube/ytdl-core");
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const stream = ytdl.default(youtubeUrl, {
      filter: "audioonly",
      quality: "lowestaudio",
    });
    stream.on("data", (chunk: Buffer) => chunks.push(chunk));
    stream.on("end", () => {
      const buffer = Buffer.concat(chunks);
      resolve(
        buffer.buffer.slice(
          buffer.byteOffset,
          buffer.byteOffset + buffer.byteLength
        )
      );
    });
    stream.on("error", reject);
  });
}

async function transcribeWithVoxtral(audioUrl: string): Promise<{
  segments: Array<{ start: number; end: number; text: string }>;
  language: "en" | "es" | "ca" | "de" | "fr";
}> {
  const apiKey = process.env.VOXTRAL_API_KEY;
  if (!apiKey) throw new Error("VOXTRAL_API_KEY is not set");

  const response = await fetch(
    "https://api.mistral.ai/v1/audio/transcriptions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url: audioUrl,
        model: "mistral-large-pixtral-latest",
        response_format: "verbose_json",
        timestamp_granularities: ["segment"],
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Voxtral API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  const rawLanguage = (data.language || "en").toLowerCase();
  const languageMap: Record<string, "en" | "es" | "ca" | "de" | "fr"> = {
    english: "en",
    spanish: "es",
    catalan: "ca",
    german: "de",
    french: "fr",
    en: "en",
    es: "es",
    ca: "ca",
    de: "de",
    fr: "fr",
  };
  const detectedLanguage = languageMap[rawLanguage] || "en";

  const segments = (
    data.segments || []
  ).map((seg: { start: number; end: number; text: string }) => ({
    start: seg.start,
    end: seg.end,
    text: seg.text.trim(),
  }));

  return { segments, language: detectedLanguage };
}

async function extractQuotesWithClaude(
  segments: Array<{ start: number; end: number; text: string }>,
  roster: Array<{
    fullName: string;
    role: string;
    nicknames: string[];
  }>,
  speakerContext: string,
  detectedLanguage: string
): Promise<
  Array<{
    speakerName: string;
    text: string;
    textOriginal: string;
    originalLanguage: "en" | "es" | "ca" | "de" | "fr";
    context: string;
    tags: string[];
    startTime: number;
    endTime: number;
  }>
> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");

  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey });

  const rosterInfo = roster
    .map(
      (r) =>
        `- ${r.fullName} (${r.role}) — also known as: ${r.nicknames.join(", ")}`
    )
    .join("\n");

  const transcriptText = segments
    .map((s) => `[${s.start.toFixed(1)}s - ${s.end.toFixed(1)}s] ${s.text}`)
    .join("\n");

  const prompt = `You are analyzing a football press conference transcript. Extract ALL notable quotes.

SPEAKER CONTEXT: ${speakerContext}
DETECTED LANGUAGE: ${detectedLanguage}

CLUB ROSTER (use these to resolve speaker names):
${rosterInfo}

TRANSCRIPT WITH TIMESTAMPS:
${transcriptText}

INSTRUCTIONS:
- Extract every notable quote: tactical insights, injury news, transfer talk, emotional moments, controversial statements, team selection, opponent analysis, and anything worth archiving
- For speakerName, use the full official name from the roster when possible
- textOriginal must be the EXACT verbatim text from the transcript, no edits
- text must be a natural, fluent English translation. If the source is already English, text should be identical to textOriginal
- originalLanguage: the language of this specific quote segment ("en", "es", "ca", "de", or "fr")
- context: one sentence in English explaining why this quote is notable
- tags: array of relevant tags from: injury, tactics, transfer, emotional, team selection, opponent analysis, motivation, form, referee, fans, future, contract, youth, debut, record
- startTime and endTime must be floats in seconds, taken from the transcript segment timestamps

Return ONLY a JSON array of objects. No prose, no markdown fences, no explanation.

Each object must have: speakerName, text, textOriginal, originalLanguage, context, tags, startTime, endTime`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 8192,
    messages: [{ role: "user", content: prompt }],
  });

  const responseText =
    response.content[0].type === "text" ? response.content[0].text : "";

  // Clean response - remove markdown fences if present
  let cleanJson = responseText.trim();
  if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson
      .replace(/^```(?:json)?\n?/, "")
      .replace(/\n?```$/, "");
  }

  const quotes = JSON.parse(cleanJson);
  if (!Array.isArray(quotes)) {
    throw new Error("Claude did not return a JSON array");
  }

  return quotes;
}

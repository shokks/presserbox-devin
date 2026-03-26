"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { Navbar } from "@/components/Navbar";
import { QuoteCard } from "@/components/QuoteCard";
import { motion } from "framer-motion";
import Link from "next/link";
import { use } from "react";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  transcribing: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  extracting: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  done: "bg-green-500/10 text-green-500 border-green-500/20",
  error: "bg-red-500/10 text-red-500 border-red-500/20",
};

export default function ConferencePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const conference = useQuery(api.pressConferences.getById, {
    id: id as Id<"pressConferences">,
  });
  const quotes = useQuery(
    api.quotes.listByPressConference,
    conference ? { pressConferenceId: conference._id } : "skip"
  );

  if (conference === undefined) {
    return (
      <div className="min-h-screen bg-bg">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse">
          <div className="h-12 bg-border rounded w-2/3 mb-4" />
          <div className="h-4 bg-border rounded w-1/3 mb-8" />
        </div>
      </div>
    );
  }

  if (conference === null) {
    return (
      <div className="min-h-screen bg-bg">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-12 text-center">
          <h1
            className="text-5xl text-white mb-4"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Conference Not Found
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Header */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-3">
              <span
                className={`text-xs uppercase tracking-wider px-2 py-0.5 rounded-sm border ${statusColors[conference.status] || ""}`}
              >
                {conference.status}
              </span>
              {conference.club && (
                <Link
                  href={`/clubs/${conference.club.slug}`}
                  className="text-xs text-muted uppercase tracking-widest hover:text-amber transition-colors"
                >
                  {conference.club.name}
                </Link>
              )}
            </div>
            <h1
              className="text-5xl sm:text-6xl text-white tracking-tight mb-3"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              {conference.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
              <span>
                {new Date(conference.date).toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <span>·</span>
              <span>{conference.speakerContext}</span>
              {conference.detectedLanguage && (
                <>
                  <span>·</span>
                  <span className="text-xs bg-amber/10 text-amber px-1.5 py-0.5 rounded-sm uppercase">
                    {conference.detectedLanguage}
                  </span>
                </>
              )}
            </div>
            <div className="mt-4">
              <a
                href={conference.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-amber hover:text-white transition-colors uppercase tracking-wider"
              >
                Watch on YouTube →
              </a>
            </div>
          </div>

          {conference.errorMessage && (
            <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-sm">
              <p className="text-sm text-red-400">{conference.errorMessage}</p>
            </div>
          )}

          {/* Quotes */}
          <h2
            className="text-3xl text-white tracking-tight mb-6"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Extracted Quotes
          </h2>
          {quotes === undefined ? (
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-surface border border-border rounded-sm p-6 animate-pulse"
                >
                  <div className="h-6 bg-border rounded w-1/4 mb-4" />
                  <div className="h-4 bg-border rounded w-full mb-2" />
                </div>
              ))}
            </div>
          ) : quotes.length > 0 ? (
            <div className="space-y-4">
              {quotes.map((quote, i) => (
                <QuoteCard
                  key={quote._id}
                  speakerName={quote.speakerName}
                  text={quote.text}
                  textOriginal={quote.textOriginal}
                  originalLanguage={quote.originalLanguage}
                  context={quote.context}
                  tags={quote.tags}
                  startTime={quote.startTime}
                  endTime={quote.endTime}
                  clubName={conference.club?.name}
                  date={conference.date}
                  index={i}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border border-border rounded-sm bg-surface">
              <p className="text-muted text-sm">
                {conference.status === "done"
                  ? "No quotes were extracted from this conference."
                  : conference.status === "error"
                    ? "Processing failed. Check the error message above."
                    : "Quotes are being processed..."}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

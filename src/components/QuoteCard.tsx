"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Id } from "../../convex/_generated/dataModel";

interface QuoteCardProps {
  speakerName: string;
  text: string;
  textOriginal: string;
  originalLanguage: "en" | "es" | "ca" | "de" | "fr";
  context: string;
  tags: string[];
  startTime: number;
  endTime: number;
  clubName?: string;
  date?: string;
  pressConferenceId?: Id<"pressConferences">;
  index?: number;
}

const languageLabels: Record<string, string> = {
  en: "EN",
  es: "ES",
  ca: "CA",
  de: "DE",
  fr: "FR",
};

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function QuoteCard({
  speakerName,
  text,
  textOriginal,
  originalLanguage,
  context,
  tags,
  startTime,
  clubName,
  date,
  index = 0,
}: QuoteCardProps) {
  const [showOriginal, setShowOriginal] = useState(false);
  const isNonEnglish = originalLanguage !== "en";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="bg-surface border border-border rounded-sm p-6 hover:border-amber/30 transition-colors group"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight" style={{ fontFamily: "var(--font-bebas)" }}>
            {speakerName}
          </h3>
          <div className="flex items-center gap-3 mt-1">
            {clubName && (
              <span className="text-xs text-muted uppercase tracking-widest">
                {clubName}
              </span>
            )}
            {date && (
              <span className="text-xs text-muted">
                {new Date(date).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            )}
          </div>
        </div>
        <span className="text-xs text-amber font-mono tabular-nums">
          {formatTime(startTime)}
        </span>
      </div>

      <blockquote className="text-lg leading-relaxed text-gray-200 mb-3 border-l-2 border-amber/40 pl-4">
        &ldquo;{text}&rdquo;
      </blockquote>

      {isNonEnglish && (
        <div className="mb-3">
          <button
            onClick={() => setShowOriginal(!showOriginal)}
            className="text-xs text-muted hover:text-amber transition-colors uppercase tracking-wider"
          >
            {showOriginal ? "Hide original" : "Show original"}
          </button>
          {showOriginal && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-2"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold bg-amber/10 text-amber px-1.5 py-0.5 rounded-sm uppercase">
                  {languageLabels[originalLanguage]}
                </span>
              </div>
              <p className="text-sm text-muted italic leading-relaxed pl-4 border-l border-border">
                &ldquo;{textOriginal}&rdquo;
              </p>
            </motion.div>
          )}
        </div>
      )}

      <p className="text-xs text-muted mb-3">{context}</p>

      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className="text-[10px] uppercase tracking-wider px-2 py-0.5 bg-white/5 text-muted rounded-sm border border-border"
          >
            {tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

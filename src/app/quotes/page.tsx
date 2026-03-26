"use client";

import { useState, useCallback } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Navbar } from "@/components/Navbar";
import { QuoteCard } from "@/components/QuoteCard";
import { SearchBar } from "@/components/SearchBar";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function QuotesContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [searchText, setSearchText] = useState(initialQuery);
  const [selectedClub, setSelectedClub] = useState<Id<"clubs"> | undefined>();
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("");

  const clubs = useQuery(api.clubs.list);

  const searchResults = useQuery(api.quotes.search, {
    searchText: searchText,
    clubId: selectedClub,
  });

  const allQuotes = useQuery(api.quotes.listAll, {
    clubId: selectedClub,
    tag: selectedTag || undefined,
    language: selectedLanguage || undefined,
  });

  const handleSearch = useCallback((query: string) => {
    setSearchText(query);
  }, []);

  const quotes = searchText.trim() ? searchResults : allQuotes;

  const filteredQuotes = quotes?.filter((q) => {
    if (selectedTag && !q.tags.includes(selectedTag)) return false;
    if (selectedLanguage && q.originalLanguage !== selectedLanguage) return false;
    return true;
  });

  const allTags = [
    "injury",
    "tactics",
    "transfer",
    "emotional",
    "team selection",
    "opponent analysis",
    "motivation",
    "form",
    "referee",
    "fans",
    "future",
    "contract",
    "youth",
    "debut",
    "record",
  ];

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1
            className="text-5xl sm:text-6xl text-white tracking-tight mb-8"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Quote Archive
          </h1>

          <SearchBar
            onSearch={handleSearch}
            className="mb-8"
            initialValue={initialQuery}
          />

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-8">
            {/* Club filter */}
            <select
              value={selectedClub || ""}
              onChange={(e) =>
                setSelectedClub(
                  e.target.value
                    ? (e.target.value as Id<"clubs">)
                    : undefined
                )
              }
              className="bg-surface border border-border rounded-sm px-3 py-2 text-sm text-white focus:outline-none focus:border-amber/50"
            >
              <option value="">All Clubs</option>
              {clubs?.map((club) => (
                <option key={club._id} value={club._id}>
                  {club.name}
                </option>
              ))}
            </select>

            {/* Tag filter */}
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="bg-surface border border-border rounded-sm px-3 py-2 text-sm text-white focus:outline-none focus:border-amber/50"
            >
              <option value="">All Tags</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>

            {/* Language filter */}
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="bg-surface border border-border rounded-sm px-3 py-2 text-sm text-white focus:outline-none focus:border-amber/50"
            >
              <option value="">All Languages</option>
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="ca">Catalan</option>
              <option value="de">German</option>
              <option value="fr">French</option>
            </select>

            {(selectedClub || selectedTag || selectedLanguage) && (
              <button
                onClick={() => {
                  setSelectedClub(undefined);
                  setSelectedTag("");
                  setSelectedLanguage("");
                }}
                className="text-xs text-amber hover:text-white transition-colors uppercase tracking-wider px-3 py-2"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Results */}
          {filteredQuotes === undefined ? (
            <div className="space-y-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-surface border border-border rounded-sm p-6 animate-pulse"
                >
                  <div className="h-6 bg-border rounded w-1/4 mb-4" />
                  <div className="h-4 bg-border rounded w-full mb-2" />
                  <div className="h-4 bg-border rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : filteredQuotes.length > 0 ? (
            <div className="space-y-4">
              {filteredQuotes.map((quote, i) => (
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
                  clubName={quote.club?.name}
                  date={quote.pressConference?.date}
                  pressConferenceId={quote.pressConferenceId}
                  index={i}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 border border-border rounded-sm bg-surface">
              <p className="text-muted text-sm">
                No quotes found. Try a different search or filter.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default function QuotesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg" />}>
      <QuotesContent />
    </Suspense>
  );
}

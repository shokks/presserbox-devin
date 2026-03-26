"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Navbar } from "@/components/Navbar";
import { QuoteCard } from "@/components/QuoteCard";
import { SearchBar } from "@/components/SearchBar";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback } from "react";

export default function Home() {
  const latestQuotes = useQuery(api.quotes.listLatest, { limit: 3 });
  const clubs = useQuery(api.clubs.list);
  const router = useRouter();

  const handleSearch = useCallback(
    (query: string) => {
      if (query.trim()) {
        router.push(`/quotes?q=${encodeURIComponent(query)}`);
      }
    },
    [router]
  );

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-amber/5 via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1
              className="text-6xl sm:text-8xl lg:text-9xl tracking-tight text-white leading-none mb-6"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Every Word.
              <br />
              <span className="text-amber">Every Confession.</span>
              <br />
              Every Press Conference.
            </h1>
            <p className="text-lg sm:text-xl text-muted max-w-2xl mx-auto mb-10">
              A multilingual archive of European football press conference
              quotes. Transcribed, translated, and searchable.
            </p>
            <SearchBar
              onSearch={handleSearch}
              className="max-w-xl mx-auto"
              placeholder="Search quotes, players, topics..."
            />
          </motion.div>
        </div>
      </section>

      {/* Club Filter */}
      {clubs && clubs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            <span className="text-xs text-muted uppercase tracking-widest whitespace-nowrap">
              Browse by club:
            </span>
            {clubs.map((club) => (
              <Link
                key={club._id}
                href={`/clubs/${club.slug}`}
                className="text-sm px-4 py-2 bg-surface border border-border rounded-sm text-muted hover:text-amber hover:border-amber/30 transition-colors whitespace-nowrap"
              >
                {club.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Latest Quotes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex items-center justify-between mb-8">
          <h2
            className="text-3xl sm:text-4xl text-white tracking-tight"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Latest Quotes
          </h2>
          <Link
            href="/quotes"
            className="text-xs uppercase tracking-wider text-amber hover:text-white transition-colors"
          >
            View all →
          </Link>
        </div>
        {latestQuotes === undefined ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bg-surface border border-border rounded-sm p-6 animate-pulse"
              >
                <div className="h-6 bg-border rounded w-1/3 mb-4" />
                <div className="h-4 bg-border rounded w-full mb-2" />
                <div className="h-4 bg-border rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : latestQuotes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestQuotes.map((quote, i) => (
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
                index={i}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border border-border rounded-sm bg-surface">
            <p className="text-muted text-sm">
              No quotes yet. Submit a press conference from the{" "}
              <Link href="/admin" className="text-amber hover:underline">
                admin panel
              </Link>{" "}
              to get started.
            </p>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs text-muted">
            Presserbox — Football press conference archive.
          </p>
        </div>
      </footer>
    </div>
  );
}

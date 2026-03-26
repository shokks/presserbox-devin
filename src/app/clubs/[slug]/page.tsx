"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Navbar } from "@/components/Navbar";
import { QuoteCard } from "@/components/QuoteCard";
import { motion } from "framer-motion";
import { use } from "react";

export default function ClubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const club = useQuery(api.clubs.getBySlug, { slug });
  const quotes = useQuery(
    api.quotes.listByClub,
    club ? { clubId: club._id } : "skip"
  );
  const roster = useQuery(
    api.roster.listByClub,
    club ? { clubId: club._id } : "skip"
  );

  if (club === undefined) {
    return (
      <div className="min-h-screen bg-bg">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="animate-pulse">
            <div className="h-12 bg-border rounded w-1/3 mb-8" />
            <div className="h-4 bg-border rounded w-full mb-2" />
          </div>
        </div>
      </div>
    );
  }

  if (club === null) {
    return (
      <div className="min-h-screen bg-bg">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h1
            className="text-5xl text-white mb-4"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Club Not Found
          </h1>
          <p className="text-muted">This club does not exist in the archive.</p>
        </div>
      </div>
    );
  }

  const activePlayers = roster?.filter(
    (r) => r.active && r.role === "Player"
  );
  const activeStaff = roster?.filter(
    (r) => r.active && r.role !== "Player"
  );

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      {/* Club Hero */}
      <section className="relative border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-b from-amber/5 via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center gap-6">
              {club.logoUrl && (
                <img
                  src={club.logoUrl}
                  alt={club.name}
                  className="w-20 h-20 object-contain"
                />
              )}
              <div>
                <h1
                  className="text-6xl sm:text-7xl text-white tracking-tight"
                  style={{ fontFamily: "var(--font-bebas)" }}
                >
                  {club.name}
                </h1>
                <p className="text-muted text-sm uppercase tracking-widest mt-1">
                  {club.league}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Quotes */}
          <div className="lg:col-span-2">
            <h2
              className="text-3xl text-white tracking-tight mb-6"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Quotes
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
                    <div className="h-4 bg-border rounded w-3/4" />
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
                    clubName={club.name}
                    index={i}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border border-border rounded-sm bg-surface">
                <p className="text-muted text-sm">
                  No quotes archived for this club yet.
                </p>
              </div>
            )}
          </div>

          {/* Roster Sidebar */}
          <div>
            <h2
              className="text-3xl text-white tracking-tight mb-6"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Roster
            </h2>
            {roster === undefined ? (
              <div className="animate-pulse space-y-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-8 bg-border rounded" />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {activeStaff && activeStaff.length > 0 && (
                  <div>
                    <h3 className="text-xs text-amber uppercase tracking-widest mb-3">
                      Staff
                    </h3>
                    <div className="space-y-1">
                      {activeStaff.map((entry) => (
                        <div
                          key={entry._id}
                          className="flex items-center justify-between py-2 px-3 bg-surface border border-border rounded-sm"
                        >
                          <span className="text-sm text-white">
                            {entry.fullName}
                          </span>
                          <span className="text-xs text-muted">
                            {entry.role}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {activePlayers && activePlayers.length > 0 && (
                  <div>
                    <h3 className="text-xs text-amber uppercase tracking-widest mb-3">
                      Players
                    </h3>
                    <div className="space-y-1">
                      {activePlayers.map((entry) => (
                        <div
                          key={entry._id}
                          className="py-2 px-3 bg-surface border border-border rounded-sm"
                        >
                          <span className="text-sm text-white">
                            {entry.fullName}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

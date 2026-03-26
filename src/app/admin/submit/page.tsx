"use client";

import { useState } from "react";
import { useMutation, useQuery, useAction } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function SubmitPage() {
  const router = useRouter();
  const clubs = useQuery(api.clubs.list);
  const createConference = useMutation(api.pressConferences.create);
  const processConference = useAction(api.pipeline.processConference);

  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [clubId, setClubId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [speakerContext, setSpeakerContext] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clubId) {
      setError("Please select a club");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const conferenceId = await createConference({
        clubId: clubId as Id<"clubs">,
        youtubeUrl,
        title,
        date,
        speakerContext,
      });
      // Trigger pipeline in the background
      processConference({ conferenceId }).catch(console.error);
      router.push("/admin/conferences");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit");
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1
          className="text-4xl text-white tracking-tight mb-8"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          Submit Press Conference
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
              YouTube URL
            </label>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full bg-surface border border-border rounded-sm px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/20"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
              Club
            </label>
            <select
              value={clubId}
              onChange={(e) => setClubId(e.target.value)}
              className="w-full bg-surface border border-border rounded-sm px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber/50"
              required
            >
              <option value="">Select a club...</option>
              {clubs?.map((club) => (
                <option key={club._id} value={club._id}>
                  {club.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Post-match press conference vs Real Madrid"
              className="w-full bg-surface border border-border rounded-sm px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/20"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-surface border border-border rounded-sm px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/20"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
              Speaker / Context
            </label>
            <textarea
              value={speakerContext}
              onChange={(e) => setSpeakerContext(e.target.value)}
              placeholder="e.g. Hansi Flick, Head Coach, post-match vs Real Madrid"
              rows={3}
              className="w-full bg-surface border border-border rounded-sm px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/20 resize-none"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-sm">
              <p className="text-xs text-red-400">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-amber text-black font-bold py-3 rounded-sm text-sm uppercase tracking-wider hover:bg-amber-dim transition-colors disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit & Process"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { motion } from "framer-motion";
import Link from "next/link";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  transcribing: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  extracting: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  done: "bg-green-500/10 text-green-500 border-green-500/20",
  error: "bg-red-500/10 text-red-500 border-red-500/20",
};

export default function ConferencesPage() {
  const conferences = useQuery(api.pressConferences.list);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center justify-between mb-8">
          <h1
            className="text-4xl text-white tracking-tight"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            Press Conferences
          </h1>
          <Link
            href="/admin/submit"
            className="text-xs uppercase tracking-wider px-4 py-2 bg-amber text-black font-bold rounded-sm hover:bg-amber-dim transition-colors"
          >
            + Submit New
          </Link>
        </div>

        {conferences === undefined ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bg-surface border border-border rounded-sm p-4 animate-pulse"
              >
                <div className="h-5 bg-border rounded w-1/3 mb-2" />
                <div className="h-4 bg-border rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : conferences.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-xs text-muted uppercase tracking-widest">
                    Title
                  </th>
                  <th className="text-left py-3 px-4 text-xs text-muted uppercase tracking-widest">
                    Club
                  </th>
                  <th className="text-left py-3 px-4 text-xs text-muted uppercase tracking-widest">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 text-xs text-muted uppercase tracking-widest">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-xs text-muted uppercase tracking-widest">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {conferences.map((conf) => (
                  <tr
                    key={conf._id}
                    className="border-b border-border/50 hover:bg-surface/50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <span className="text-sm text-white">{conf.title}</span>
                      {conf.status === "error" && conf.errorMessage && (
                        <p className="text-xs text-red-400 mt-1 max-w-xs truncate">
                          {conf.errorMessage}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-muted">
                        {conf.club?.name || "—"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-muted">
                        {new Date(conf.date).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs uppercase tracking-wider px-2 py-0.5 rounded-sm border ${statusColors[conf.status] || ""}`}
                      >
                        {conf.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <Link
                        href={`/conferences/${conf._id}`}
                        className="text-xs text-amber hover:text-white transition-colors uppercase tracking-wider"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 border border-border rounded-sm bg-surface">
            <p className="text-muted text-sm mb-4">
              No press conferences submitted yet.
            </p>
            <Link
              href="/admin/submit"
              className="text-xs text-amber hover:text-white transition-colors uppercase tracking-wider"
            >
              Submit your first conference →
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}

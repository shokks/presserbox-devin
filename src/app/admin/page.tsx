"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { motion } from "framer-motion";
import Link from "next/link";

export default function AdminDashboard() {
  const { signOut } = useAuthActions();
  const clubs = useQuery(api.clubs.list);
  const conferences = useQuery(api.pressConferences.list);

  const totalConferences = conferences?.length || 0;
  const doneConferences = conferences?.filter((c) => c.status === "done").length || 0;
  const errorConferences = conferences?.filter((c) => c.status === "error").length || 0;
  const pendingConferences = conferences?.filter(
    (c) => c.status !== "done" && c.status !== "error"
  ).length || 0;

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
            Admin Dashboard
          </h1>
          <button
            onClick={() => signOut()}
            className="text-xs text-muted hover:text-white uppercase tracking-wider transition-colors"
          >
            Sign Out
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
          <div className="bg-surface border border-border rounded-sm p-4">
            <p className="text-xs text-muted uppercase tracking-widest mb-1">
              Clubs
            </p>
            <p className="text-3xl text-white" style={{ fontFamily: "var(--font-bebas)" }}>
              {clubs?.length || 0}
            </p>
          </div>
          <div className="bg-surface border border-border rounded-sm p-4">
            <p className="text-xs text-muted uppercase tracking-widest mb-1">
              Conferences
            </p>
            <p className="text-3xl text-white" style={{ fontFamily: "var(--font-bebas)" }}>
              {totalConferences}
            </p>
          </div>
          <div className="bg-surface border border-border rounded-sm p-4">
            <p className="text-xs text-green-500 uppercase tracking-widest mb-1">
              Completed
            </p>
            <p className="text-3xl text-green-500" style={{ fontFamily: "var(--font-bebas)" }}>
              {doneConferences}
            </p>
          </div>
          <div className="bg-surface border border-border rounded-sm p-4">
            <p className="text-xs text-yellow-500 uppercase tracking-widest mb-1">
              In Progress
            </p>
            <p className="text-3xl text-yellow-500" style={{ fontFamily: "var(--font-bebas)" }}>
              {pendingConferences}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <h2
          className="text-2xl text-white tracking-tight mb-4"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/admin/submit"
            className="bg-surface border border-border rounded-sm p-6 hover:border-amber/30 transition-colors group"
          >
            <h3 className="text-lg text-white group-hover:text-amber transition-colors mb-1" style={{ fontFamily: "var(--font-bebas)" }}>
              Submit Conference
            </h3>
            <p className="text-xs text-muted">
              Add a new YouTube press conference URL for processing
            </p>
          </Link>
          <Link
            href="/admin/conferences"
            className="bg-surface border border-border rounded-sm p-6 hover:border-amber/30 transition-colors group"
          >
            <h3 className="text-lg text-white group-hover:text-amber transition-colors mb-1" style={{ fontFamily: "var(--font-bebas)" }}>
              View Conferences
            </h3>
            <p className="text-xs text-muted">
              Monitor processing status and view extracted quotes
            </p>
          </Link>
          <Link
            href="/admin/roster"
            className="bg-surface border border-border rounded-sm p-6 hover:border-amber/30 transition-colors group"
          >
            <h3 className="text-lg text-white group-hover:text-amber transition-colors mb-1" style={{ fontFamily: "var(--font-bebas)" }}>
              Manage Roster
            </h3>
            <p className="text-xs text-muted">
              Add, edit, or remove players and staff for each club
            </p>
          </Link>
        </div>

        {/* Recent Errors */}
        {errorConferences > 0 && (
          <div className="mt-8">
            <h2
              className="text-2xl text-red-400 tracking-tight mb-4"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              Recent Errors
            </h2>
            <div className="space-y-2">
              {conferences
                ?.filter((c) => c.status === "error")
                .slice(0, 5)
                .map((conf) => (
                  <div
                    key={conf._id}
                    className="bg-red-500/5 border border-red-500/20 rounded-sm p-4"
                  >
                    <p className="text-sm text-white">{conf.title}</p>
                    <p className="text-xs text-red-400 mt-1">
                      {conf.errorMessage}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

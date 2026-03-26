"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { motion } from "framer-motion";

export default function RosterPage() {
  const clubs = useQuery(api.clubs.list);
  const [selectedClub, setSelectedClub] = useState<string>("");
  const roster = useQuery(
    api.roster.listByClub,
    selectedClub ? { clubId: selectedClub as Id<"clubs"> } : "skip"
  );
  const createEntry = useMutation(api.roster.create);
  const updateEntry = useMutation(api.roster.update);
  const removeEntry = useMutation(api.roster.remove);
  const seedBarcelona = useMutation(api.seed.seedBarcelona);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<Id<"rosterEntries"> | null>(null);
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("Player");
  const [nicknamesInput, setNicknamesInput] = useState("");
  const [active, setActive] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const resetForm = () => {
    setFullName("");
    setRole("Player");
    setNicknamesInput("");
    setActive(true);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedBarcelona();
      // Auto-select Barcelona after seeding
      const updatedClubs = clubs;
      if (updatedClubs) {
        const barca = updatedClubs.find((c) => c.slug === "barcelona");
        if (barca) setSelectedClub(barca._id);
      }
    } catch (err) {
      console.error("Seed error:", err);
    }
    setSeeding(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nicknames = nicknamesInput
      .split(",")
      .map((n) => n.trim())
      .filter(Boolean);

    if (editingId) {
      await updateEntry({
        id: editingId,
        fullName,
        role,
        nicknames,
        active,
      });
    } else {
      await createEntry({
        clubId: selectedClub as Id<"clubs">,
        fullName,
        role,
        nicknames,
        active,
      });
    }
    resetForm();
  };

  const startEdit = (entry: {
    _id: Id<"rosterEntries">;
    fullName: string;
    role: string;
    nicknames: string[];
    active: boolean;
  }) => {
    setEditingId(entry._id);
    setFullName(entry.fullName);
    setRole(entry.role);
    setNicknamesInput(entry.nicknames.join(", "));
    setActive(entry.active);
    setShowForm(true);
  };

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
            Roster Manager
          </h1>
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="text-xs uppercase tracking-wider px-4 py-2 bg-surface border border-border text-muted hover:text-amber hover:border-amber/30 rounded-sm transition-colors disabled:opacity-50"
          >
            {seeding ? "Seeding..." : "Seed Barcelona"}
          </button>
        </div>

        {/* Club selector */}
        <div className="mb-8">
          <select
            value={selectedClub}
            onChange={(e) => {
              setSelectedClub(e.target.value);
              resetForm();
            }}
            className="bg-surface border border-border rounded-sm px-4 py-2.5 text-white text-sm focus:outline-none focus:border-amber/50 min-w-64"
          >
            <option value="">Select a club...</option>
            {clubs?.map((club) => (
              <option key={club._id} value={club._id}>
                {club.name}
              </option>
            ))}
          </select>
        </div>

        {selectedClub && (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2
                className="text-2xl text-white tracking-tight"
                style={{ fontFamily: "var(--font-bebas)" }}
              >
                {clubs?.find((c) => c._id === selectedClub)?.name} Roster
              </h2>
              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="text-xs uppercase tracking-wider px-4 py-2 bg-amber text-black font-bold rounded-sm hover:bg-amber-dim transition-colors"
              >
                + Add Entry
              </button>
            </div>

            {/* Add/Edit Form */}
            {showForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mb-8 bg-surface border border-border rounded-sm p-6"
              >
                <h3 className="text-sm text-white uppercase tracking-wider mb-4">
                  {editingId ? "Edit Entry" : "New Entry"}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-bg border border-border rounded-sm px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber/50"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
                        Role
                      </label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full bg-bg border border-border rounded-sm px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber/50"
                      >
                        <option value="Player">Player</option>
                        <option value="Head Coach">Head Coach</option>
                        <option value="Assistant Coach">Assistant Coach</option>
                        <option value="Sporting Director">Sporting Director</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
                      Nicknames (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={nicknamesInput}
                      onChange={(e) => setNicknamesInput(e.target.value)}
                      placeholder="e.g. Lewy, Lewi"
                      className="w-full bg-bg border border-border rounded-sm px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber/50"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={(e) => setActive(e.target.checked)}
                        className="rounded border-border bg-bg text-amber focus:ring-amber"
                      />
                      <span className="text-xs text-muted uppercase tracking-wider">
                        Active
                      </span>
                    </label>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="text-xs uppercase tracking-wider px-4 py-2 bg-amber text-black font-bold rounded-sm hover:bg-amber-dim transition-colors"
                    >
                      {editingId ? "Update" : "Add"}
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-xs uppercase tracking-wider px-4 py-2 text-muted hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* Roster List */}
            {roster === undefined ? (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="bg-surface border border-border rounded-sm p-4 animate-pulse"
                  >
                    <div className="h-5 bg-border rounded w-1/3" />
                  </div>
                ))}
              </div>
            ) : roster.length > 0 ? (
              <div className="space-y-1">
                {roster.map((entry) => (
                  <div
                    key={entry._id}
                    className="flex items-center justify-between bg-surface border border-border rounded-sm px-4 py-3 hover:border-border transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <span className="text-sm text-white">
                          {entry.fullName}
                        </span>
                        <span className="text-xs text-muted ml-2">
                          {entry.role}
                        </span>
                      </div>
                      {entry.nicknames.length > 0 && (
                        <div className="flex gap-1">
                          {entry.nicknames.map((nick) => (
                            <span
                              key={nick}
                              className="text-[10px] px-1.5 py-0.5 bg-white/5 text-muted rounded-sm border border-border"
                            >
                              {nick}
                            </span>
                          ))}
                        </div>
                      )}
                      {!entry.active && (
                        <span className="text-[10px] px-1.5 py-0.5 bg-red-500/10 text-red-400 rounded-sm">
                          Inactive
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => startEdit(entry)}
                        className="text-xs text-muted hover:text-amber transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => removeEntry({ id: entry._id })}
                        className="text-xs text-muted hover:text-red-400 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border border-border rounded-sm bg-surface">
                <p className="text-muted text-sm">
                  No roster entries for this club. Add players and staff above.
                </p>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}

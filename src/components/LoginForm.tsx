"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { motion } from "framer-motion";

export function LoginForm() {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signIn("password", { email, password, flow: mode });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm"
      >
        <div className="bg-surface border border-border rounded-sm p-8">
          <h2
            className="text-3xl text-white tracking-tight text-center mb-2"
            style={{ fontFamily: "var(--font-bebas)" }}
          >
            {mode === "signIn" ? "Admin Login" : "Create Account"}
          </h2>
          <p className="text-xs text-muted text-center mb-6 uppercase tracking-widest">
            Presserbox Admin Panel
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-bg border border-border rounded-sm px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/20"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-muted uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-bg border border-border rounded-sm px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber/50 focus:ring-1 focus:ring-amber/20"
                required
              />
            </div>
            {error && (
              <p className="text-xs text-red-400">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber text-black font-bold py-2.5 rounded-sm text-sm uppercase tracking-wider hover:bg-amber-dim transition-colors disabled:opacity-50"
            >
              {loading ? "..." : mode === "signIn" ? "Sign In" : "Create Account"}
            </button>
          </form>
          <button
            onClick={() => setMode(mode === "signIn" ? "signUp" : "signIn")}
            className="w-full mt-4 text-xs text-muted hover:text-amber transition-colors text-center"
          >
            {mode === "signIn"
              ? "Need an account? Sign up"
              : "Already have an account? Sign in"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

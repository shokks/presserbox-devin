"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Navbar() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <nav className="border-b border-border bg-[#0a0a0f]/90 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <span
              className="text-2xl tracking-wider text-white group-hover:text-amber transition-colors"
              style={{ fontFamily: "var(--font-bebas)" }}
            >
              PRESSERBOX
            </span>
            <span className="w-2 h-2 bg-amber rounded-full animate-pulse" />
          </Link>
          <div className="flex items-center gap-6">
            <Link
              href="/quotes"
              className={`text-sm uppercase tracking-wider transition-colors ${
                pathname === "/quotes"
                  ? "text-amber"
                  : "text-muted hover:text-white"
              }`}
            >
              Archive
            </Link>
            <Link
              href="/clubs/barcelona"
              className={`text-sm uppercase tracking-wider transition-colors ${
                pathname?.startsWith("/clubs")
                  ? "text-amber"
                  : "text-muted hover:text-white"
              }`}
            >
              Clubs
            </Link>
            {isAdmin ? (
              <Link
                href="/admin"
                className="text-xs uppercase tracking-wider px-3 py-1.5 bg-amber/10 text-amber border border-amber/20 rounded-sm hover:bg-amber/20 transition-colors"
              >
                Admin
              </Link>
            ) : (
              <Link
                href="/admin"
                className="text-xs uppercase tracking-wider text-muted hover:text-white transition-colors"
              >
                Admin
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

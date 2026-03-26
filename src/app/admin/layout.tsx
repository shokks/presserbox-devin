"use client";

import { Navbar } from "@/components/Navbar";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navItems = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/submit", label: "Submit" },
    { href: "/admin/conferences", label: "Conferences" },
    { href: "/admin/roster", label: "Roster" },
  ];

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <div className="border-b border-border bg-surface/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 h-12">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs uppercase tracking-wider transition-colors ${
                  pathname === item.href
                    ? "text-amber border-b-2 border-amber"
                    : "text-muted hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

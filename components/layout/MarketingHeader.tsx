"use client";

import * as React from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { UserMenu } from "@/components/auth/UserMenu";
import { BrandMark } from "@/components/ui/BrandMark";
import type { SessionUser } from "@/lib/auth/session";

const navItems = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Templates", href: "#templates" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export function MarketingHeader({ user }: { user: Pick<SessionUser, "name" | "email" | "picture"> | null }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/95 border-b border-border shadow-soft">
      <div className="h-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 flex items-center justify-between gap-4">
        <BrandMark href="/" size="md" />

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-text-secondary"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-primary transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <UserMenu user={user} />
          ) : (
            <Link
              href="/signin"
              className="hidden sm:inline text-sm font-medium text-text-secondary hover:text-primary transition-colors"
            >
              Sign in
            </Link>
          )}
          <a
            href="#build"
            className="bg-primary text-white px-4 sm:px-5 py-2.5 rounded-[10px] text-sm font-semibold hover:bg-primary-hover transition-colors whitespace-nowrap"
          >
            Build my site
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-[10px] border border-border text-text-primary hover:bg-surface-subtle transition-colors"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-surface px-4 py-4">
          <nav className="flex flex-col gap-3 text-sm font-medium text-text-secondary">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 hover:text-primary transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

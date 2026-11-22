import { ExternalLink } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

import { AuthControl } from "@/components/auth/AuthControl";
import { cn } from "@/lib/utils";

const focusRing =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="16"
        cy="16"
        r="13"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="2"
      />
      <circle
        cx="16"
        cy="16"
        r="13"
        stroke="hsl(var(--primary))"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="20.4 61.3"
        transform="rotate(-90 16 16)"
      />
      <circle cx="16" cy="16" r="3.5" fill="hsl(var(--primary))" />
    </svg>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
        <Link
          to="/"
          className={cn(
            "flex items-center gap-2.5 rounded-md text-foreground",
            focusRing,
          )}
        >
          <BrandMark className="size-7" />
          <span className="font-display text-base font-semibold tracking-tight sm:text-lg">
            SongKey<span className="text-primary">Finder</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-0 sm:gap-2">
          <NavLink
            to="/analyze"
            className={({ isActive }) =>
              cn(
                "rounded-md px-1.5 py-2 text-sm font-medium transition-colors sm:px-3",
                focusRing,
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )
            }
          >
            Analyze
          </NavLink>
          <NavLink
            to="/saved-songs"
            className={({ isActive }) =>
              cn(
                "rounded-md px-1.5 py-2 text-sm font-medium transition-colors sm:px-3",
                focusRing,
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )
            }
          >
            <span className="sm:hidden">Saved</span>
            <span className="hidden sm:inline">Saved Songs</span>
          </NavLink>
          <AuthControl />
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex flex-col gap-1">
          <p>SongKeyFinder is a personal, noncommercial project.</p>
          <p>
            Designed &amp; Developed by{" "}
            <a
              href="https://github.com/shawwnn"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex items-center gap-1 rounded-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground",
                focusRing,
              )}
            >
              ShawnDev
              <ExternalLink className="size-3" aria-hidden="true" />
              <span className="sr-only">
                (opens GitHub profile in a new tab)
              </span>
            </a>
          </p>
        </div>
        <p>
          Prototype with sample data. Analyzed sources remain subject to their
          owners' terms and copyright.
        </p>
      </div>
    </footer>
  );
}

export default function AppShell() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className={cn(
          "sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground",
          focusRing,
        )}
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

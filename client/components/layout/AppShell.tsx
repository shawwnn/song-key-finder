import {
  AudioLines,
  Music2,
  CalendarDays,
  CircleAlert,
  ExternalLink,
  History,
  ShieldCheck,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";
import { useQueue } from "@/analysis/QueueProvider";
import { QueueActivityPanel } from "@/components/analysis/QueueActivityPanel";
import { ActiveAnalysisStrip } from "@/components/analysis/ActiveAnalysisStrip";
import { useActiveAnalysis } from "@/analysis/AnalysisProvider";
import { cn } from "@/lib/utils";
import { useSongBulletinCount } from "@/lib/use-song-bulletin-count";

const focusRing =
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const primaryLinks = [
  { to: "/analyze", label: "Analyze", Icon: AudioLines },
  { to: "/songs", label: "Songs", Icon: Music2 },
] as const;

const teamLinks = [
  { to: "/weekly-setlist", label: "Weekly Setlist", Icon: CalendarDays },
  { to: "/song-recency", label: "Song Recency", Icon: History },
] as const;

const adminLink = {
  to: "/admin",
  label: "Admin",
  Icon: ShieldCheck,
} as const;

function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className="relative block size-5" aria-hidden="true">
      <span
        className={cn(
          "absolute left-0 top-0 h-0.5 w-5 origin-center rounded-full bg-foreground transition-transform duration-300 motion-reduce:transition-none",
          open && "translate-y-[9px] rotate-45",
        )}
      />
      <span
        className={cn(
          "absolute left-0 top-1/2 h-0.5 w-5 -translate-y-1/2 rounded-full bg-foreground transition-all duration-300 motion-reduce:transition-none",
          open && "scale-x-0 opacity-0",
        )}
      />
      <span
        className={cn(
          "absolute bottom-0 left-0 h-0.5 w-5 origin-center rounded-full bg-foreground transition-transform duration-300 motion-reduce:transition-none",
          open && "-translate-y-[9px] -rotate-45",
        )}
      />
    </span>
  );
}

function PrimaryNavLink({
  to,
  label,
  Icon,
  onNavigate,
  className,
  badge,
}: {
  to: string;
  label: string;
  Icon: LucideIcon;
  onNavigate?: () => void;
  className?: string;
  badge?: boolean;
}) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "inline-flex items-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors",
          focusRing,
          isActive
            ? "text-primary"
            : "text-muted-foreground hover:text-foreground",
          className,
        )
      }
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {label}
      {badge ? (
        <span
          className="inline-flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground"
          aria-label="result ready"
        >
          !
        </span>
      ) : null}
    </NavLink>
  );
}

function AccessDeniedBanner() {
  return (
    <div className="border-t border-destructive/20 bg-destructive/5">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <p role="alert" className="text-sm text-destructive">
          This Google account is not approved for SongKeyFinder. Use Sign in to
          choose an approved account.
        </p>
        <AuthControl />
      </div>
    </div>
  );
}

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
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { status, isAdmin, authError, retryAuth } = useAuth();
  const activeAnalysis = useActiveAnalysis();
  const bulletinCount = useSongBulletinCount(status === "signedIn" && isAdmin);
  const queue = useQueue();
  const accessDenied = status === "accessDenied";
  const allLinks = [
    ...primaryLinks,
    ...(status === "signedIn" ? teamLinks : []),
    ...(isAdmin ? [adminLink] : []),
  ];
  const visibleLinks = accessDenied
    ? allLinks.filter((link) => link.to !== "/songs")
    : allLinks;

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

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
          <BrandMark className="size-7 shrink-0 max-[380px]:hidden" />
          <span className="font-display text-sm font-semibold tracking-tight sm:text-lg">
            SongKey<span className="text-primary">Finder</span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 lg:flex lg:gap-2"
        >
          {visibleLinks.map((link) => (
            <PrimaryNavLink
              key={link.to}
              {...link}
              badge={
                !queue?.enabled && link.to === "/analyze" && activeAnalysis?.status === "complete"
              }
              className="px-2 py-2 sm:px-3"
            />
          ))}
          {accessDenied ? null : <AuthControl />}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
        <QueueActivityPanel />
        {bulletinCount > 0 && (
          <Link
            to="/admin/song-duplicates"
            aria-label={`Song duplicates, ${bulletinCount} to review`}
            title="Review song duplicates"
            onClick={() => setMenuOpen(false)}
            className={cn(
              "inline-flex min-h-10 items-center gap-1.5 rounded-md border border-warning/40 bg-warning/10 px-2 text-xs font-medium text-warning hover:bg-warning/20 sm:px-3 sm:text-sm",
              focusRing,
            )}
          >
            <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
            Song duplicates
          </Link>
        )}
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
          className={cn(
            "flex size-10 items-center justify-center rounded-md border border-primary/40 bg-primary/10 transition-colors hover:bg-primary/20",
            focusRing,
          )}
        >
          <MenuIcon open={menuOpen} />
        </button>
        </div>
      </div>
      {menuOpen ? (
        <nav
          id="mobile-menu"
          aria-label="Menu navigation"
          className="absolute inset-x-0 top-full flex flex-col gap-1 border-b border-primary/30 bg-card/95 px-5 py-4 shadow-lg backdrop-blur-md lg:left-auto lg:right-8 lg:w-64 lg:rounded-b-lg lg:border-x"
        >
          {visibleLinks.map((link) => (
            <PrimaryNavLink
              key={link.to}
              {...link}
              badge={
                !queue?.enabled && link.to === "/analyze" && activeAnalysis?.status === "complete"
              }
              className="px-3 py-3 text-base"
              onNavigate={() => setMenuOpen(false)}
            />
          ))}
          {accessDenied ? null : (
            <div onClick={() => setMenuOpen(false)}>
              <AuthControl />
            </div>
          )}
        </nav>
      ) : null}
      {authError && (
        <div className="border-t border-destructive/20 bg-destructive/5 px-4 py-3">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
            <p role="alert" className="text-sm text-destructive">
              {authError}
            </p>
            <button
              type="button"
              onClick={retryAuth}
              className="rounded-md border border-border px-3 py-1 text-sm"
            >
              Retry
            </button>
          </div>
        </div>
      )}
      {accessDenied ? <AccessDeniedBanner /> : null}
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

function OfflineNotice() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const updateStatus = () => setIsOffline(!navigator.onLine);
    updateStatus();
    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);
    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-warning/30 bg-warning/10 px-5 py-3 text-sm text-warning sm:px-8"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-2">
        <WifiOff className="size-4 shrink-0" aria-hidden="true" />
        <span>
          You&apos;re offline. The app shell is available, but analysis and
          saved-song syncing require a connection.
        </span>
      </div>
    </div>
  );
}

export default function AppShell() {
  const queue = useQueue();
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
      {!queue?.enabled && <ActiveAnalysisStrip />}
      <OfflineNotice />
      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

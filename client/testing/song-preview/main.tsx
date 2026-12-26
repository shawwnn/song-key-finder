import "../../global.css";
import { lazy, Suspense, useState } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "@/components/ui/button";
declare const __SONG_PREVIEW__: boolean;
const SearchPreview = lazy(() => import("./SearchPreview").then((module) => ({ default: module.SearchPreview })));
const ReviewPreview = lazy(() => import("./ReviewPreview").then((module) => ({ default: module.ReviewPreview })));
const AdminPreview = lazy(() => import("./AdminPreview").then((module) => ({ default: module.AdminPreview })));

function Preview() {
  const [view, setView] = useState<"search" | "admin" | "reviews">("search");
  return <main className="mx-auto max-w-2xl space-y-4 p-4">
    <h1 className="text-2xl font-bold">Local song preview</h1>
    <p className="text-sm text-muted-foreground">Sample data only. Changes stay on this screen.</p>
    <nav className="flex flex-wrap gap-2" aria-label="Preview views">
      <Button variant={view === "search" ? "default" : "outline"} aria-pressed={view === "search"} onClick={() => setView("search")}>
        Song selection
      </Button>
      <Button variant={view === "admin" ? "default" : "outline"} aria-pressed={view === "admin"} onClick={() => setView("admin")}>
        Admin review
      </Button>
      <Button variant={view === "reviews" ? "default" : "outline"} aria-pressed={view === "reviews"}
        onClick={() => setView("reviews")}>Key reviews</Button>
    </nav>
    {view === "admin" ? <AdminPreview /> : view === "reviews" ? <ReviewPreview /> : <SearchPreview />}
  </main>;
}

const root = createRoot(document.getElementById("root")!);
if (typeof __SONG_PREVIEW__ !== "undefined" && __SONG_PREVIEW__) {
  root.render(<Suspense fallback={<p>Loading preview…</p>}><Preview /></Suspense>);
} else {
  root.render(<p>Start the local song preview with its test configuration.</p>);
}

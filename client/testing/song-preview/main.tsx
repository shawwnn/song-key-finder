import "../../global.css";
import { lazy, Suspense, useState } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "@/components/ui/button";
declare const __SONG_PREVIEW__: boolean;
const SearchPreview = lazy(() => import("./SearchPreview").then((module) => ({ default: module.SearchPreview })));
const AdminPreview = lazy(() => import("./AdminPreview").then((module) => ({ default: module.AdminPreview })));

function Preview() {
  const [admin, setAdmin] = useState(false);
  return <main className="mx-auto max-w-2xl space-y-4 p-4">
    <h1 className="text-2xl font-bold">Local song preview</h1>
    <p className="text-sm text-muted-foreground">Sample data only. Changes stay on this screen.</p>
    <nav className="flex flex-wrap gap-2" aria-label="Preview views">
      <Button variant={admin ? "outline" : "default"} aria-pressed={!admin} onClick={() => setAdmin(false)}>
        Song selection
      </Button>
      <Button variant={admin ? "default" : "outline"} aria-pressed={admin} onClick={() => setAdmin(true)}>
        Admin review
      </Button>
    </nav>
    {admin ? <AdminPreview /> : <SearchPreview />}
  </main>;
}

const root = createRoot(document.getElementById("root")!);
if (typeof __SONG_PREVIEW__ !== "undefined" && __SONG_PREVIEW__) {
  root.render(<Suspense fallback={<p>Loading preview…</p>}><Preview /></Suspense>);
} else {
  root.render(<p>Start the local song preview with its test configuration.</p>);
}

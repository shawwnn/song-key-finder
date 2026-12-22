import "../../global.css";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "@/components/ui/button";
import { SearchPreview } from "./SearchPreview";
import { AdminPreview } from "./AdminPreview";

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

createRoot(document.getElementById("root")!).render(<Preview />);

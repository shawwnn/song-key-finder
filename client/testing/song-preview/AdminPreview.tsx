import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SongDuplicateCompare } from "@/components/song-bulletin/SongDuplicateCompare";
import { sampleDuplicate } from "./fixtures";

export function AdminPreview() {
  const [done, setDone] = useState(false);
  if (done) return <div className="space-y-3">
    <p role="status">Sample review completed locally.</p>
    <Button onClick={() => setDone(false)}>Reset sample review</Button>
  </div>;
  return <SongDuplicateCompare preview={sampleDuplicate} onDone={async () => setDone(true)} />;
}

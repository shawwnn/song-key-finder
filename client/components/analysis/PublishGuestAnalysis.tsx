import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PublishAnalysis } from "./PublishAnalysis";
import type { AnalysisSongToSave } from "./SaveAnalysisResult";

export function PublishGuestAnalysis({ userId, song, onCancel }: {
  userId: string;
  song: AnalysisSongToSave;
  onCancel: () => void;
}) {
  const [consent, setConsent] = useState(false);
  if (consent) return <PublishAnalysis userId={userId} song={song} />;
  return <div className="space-y-3">
    <p>{song.keyTonic} {song.mode}</p>
    <p>Publish this analysis so other signed-in users can see it?</p>
    <Button onClick={() => setConsent(true)}>Publish to Songs</Button>
    <Button variant="ghost" onClick={onCancel}>Keep private</Button>
  </div>;
}

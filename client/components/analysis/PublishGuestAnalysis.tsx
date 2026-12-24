import { posterDisplayName } from "@/lib/poster-name";
import { useAuth } from "@/auth/AuthProvider";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PublishAnalysis } from "./PublishAnalysis";
import type { AnalysisSongToSave } from "./SaveAnalysisResult";

export function PublishGuestAnalysis({ userId, song, onCancel }: {
  userId: string;
  song: AnalysisSongToSave;
  onCancel: () => void;
}) {
  const { user } = useAuth();
  const [consent, setConsent] = useState(false);
  if (consent) return user ? <PublishAnalysis userId={userId} posterName={posterDisplayName(user)} song={song} /> : null;
  return <div className="space-y-3">
    <p>{song.keyTonic} {song.mode}</p>
    <p>Publish this analysis so other signed-in users can see it?</p>
    <Button onClick={() => setConsent(true)}>Publish to Songs</Button>
    <Button variant="ghost" onClick={onCancel}>Keep private</Button>
  </div>;
}

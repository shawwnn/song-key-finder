import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  clearPendingSavedSong,
  storePendingSavedSong,
} from "@/lib/pending-saved-song";
import { savedSongInputSchema, type KeyMode, type KeyTonic } from "@/lib/saved-song";
import {
  createSavedSong,
  SavedSongsRequestError,
  SavedSongsUnavailableError,
} from "@/lib/saved-songs-repository";

export interface AnalysisSongToSave {
  keyTonic: KeyTonic;
  mode: KeyMode;
  sourceUrl: string | null;
}

interface SaveAnalysisResultProps {
  song: AnalysisSongToSave;
  restored?: boolean;
  onCancelRestored?: () => void;
}

export function SaveAnalysisResult({ song, restored = false, onCancelRestored }: SaveAnalysisResultProps) {
  const { status, user, signInWithGoogle } = useAuth();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(restored);
  const [title, setTitle] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function cancel() {
    clearPendingSavedSong();
    setFeedback(null);
    setIsOpen(false);
    onCancelRestored?.();
  }

  async function beginSave() {
    setFeedback(null);
    if (status === "loading") return;
    if (status === "unconfigured") {
      setFeedback("Saved Songs is not configured in this environment yet.");
      return;
    }
    if (status === "signedIn") {
      setIsOpen(true);
      return;
    }

    if (!storePendingSavedSong(song)) {
      setFeedback("We could not carry this result through sign-in. You can add it manually in Saved Songs.");
      return;
    }

    const action = await signInWithGoogle("/analyze");
    if (action.error) {
      clearPendingSavedSong();
      setFeedback(action.error);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    const parsed = savedSongInputSchema.safeParse({
      songTitle: title,
      keyTonic: song.keyTonic,
      mode: song.mode,
      sourceUrl: song.sourceUrl,
    });
    if (!parsed.success) {
      setFeedback(parsed.error.issues[0]?.message ?? "Check the song details and try again.");
      return;
    }

    setIsSaving(true);
    setFeedback(null);
    try {
      await createSavedSong(parsed.data, user.id);
      clearPendingSavedSong();
      await queryClient.invalidateQueries({ queryKey: ["saved-songs", user.id] });
      toast.success(`${parsed.data.songTitle} added`);
      setFeedback("Song saved to your library.");
    } catch (error) {
      if (error instanceof SavedSongsUnavailableError) {
        setFeedback("Saved Songs is not configured in this environment yet.");
      } else if (error instanceof SavedSongsRequestError) {
        setFeedback("We could not save your song. Try again.");
      } else {
        setFeedback("We could not save your song. Check the details and try again.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  if (!isOpen) {
    return (
      <div>
        <Button type="button" variant="secondary" size="lg" onClick={() => void beginSave()} disabled={status === "loading"}>
          {status === "loading" ? "Checking saved library…" : "Save key"}
        </Button>
        {feedback ? <p role="status" className="mt-3 text-sm text-muted-foreground">{feedback}</p> : null}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-xl border border-border bg-background/50 p-5">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">Save this estimate</p>
      <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-foreground">Add it to your library</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Detected key: {song.keyTonic} {song.mode}. You can edit it later in Saved Songs.</p>
      <div className="mt-5">
        <Label htmlFor="analysis-song-title">Song title</Label>
        <Input id="analysis-song-title" value={title} onChange={(event) => { setTitle(event.target.value); setFeedback(null); }} className="mt-2" maxLength={200} autoComplete="off" aria-invalid={feedback?.startsWith("Enter a song title.") ? true : undefined} />
      </div>
      {feedback ? <p role="status" className="mt-3 text-sm text-muted-foreground">{feedback}</p> : null}
      <div className="mt-5 flex flex-wrap gap-3">
        <Button type="submit" disabled={isSaving}>{isSaving ? "Saving…" : "Save to library"}</Button>
        {feedback === "Song saved to your library." ? <Button asChild type="button" variant="secondary"><Link to="/saved-songs">View Saved Songs</Link></Button> : null}
        <Button type="button" variant="ghost" onClick={cancel} disabled={isSaving}>Cancel</Button>
      </div>
    </form>
  );
}

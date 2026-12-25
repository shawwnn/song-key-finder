import { useEffect, useRef, useState, type FormEvent } from "react";
import { LoaderCircle, WandSparkles } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { useApiReadiness, warmApi } from "@/lib/api-readiness";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  clearPendingSavedSong,
  storePendingSavedSong,
} from "@/lib/pending-saved-song";
import { createIdempotencyKey } from "@/lib/idempotency";
import {
  savedSongInputSchema,
  type KeyMode,
  type KeyTonic,
} from "@/lib/saved-song";
import { savedSongErrorFeedback } from "@/lib/saved-song-error";
import { createSavedSong } from "@/lib/saved-songs-repository";
import { fetchYouTubeMetadata } from "@/lib/youtube-title";
import { suggestYouTubeSong } from "@shared/youtube-song-suggestion";
import { validateSongUrl } from "@/lib/validate-song-url";

export interface AnalysisSongToSave {
  keyTonic: KeyTonic;
  mode: KeyMode;
  sourceUrl: string | null;
  idempotencyKey?: string;
}

interface SaveAnalysisResultProps {
  song: AnalysisSongToSave;
  restored?: boolean;
  onCancelRestored?: () => void;
  onOpenChange?: (open: boolean) => void;
  onSaved?: () => void;
}

export function SaveAnalysisResult({
  song,
  restored = false,
  onCancelRestored,
  onOpenChange,
  onSaved,
}: SaveAnalysisResultProps) {
  const { status, user, signInWithGoogle } = useAuth();
  const apiReadiness = useApiReadiness();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(restored);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [isSmartFilling, setIsSmartFilling] = useState(false);
  const [confirmingSmartFill, setConfirmingSmartFill] = useState(false);
  const [idempotencyKey] = useState(
    () => song.idempotencyKey ?? createIdempotencyKey(),
  );
  const submitGuardRef = useRef(false);

  useEffect(() => {
    onOpenChange?.(isOpen);
  }, [isOpen, onOpenChange]);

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

    if (!storePendingSavedSong({ ...song, idempotencyKey })) {
      setFeedback(
        "We could not carry this result through sign-in. You can add it manually in Saved Songs.",
      );
      return;
    }

    void warmApi();
    const action = await signInWithGoogle("/analyze");
    if (action.error) {
      clearPendingSavedSong();
      setFeedback(action.error);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || hasSaved || submitGuardRef.current) return;

    const parsed = savedSongInputSchema.safeParse({
      songTitle: title,
      artist,
      keyTonic: song.keyTonic,
      mode: song.mode,
      sourceUrl: song.sourceUrl,
    });
    if (!parsed.success) {
      setFeedback(
        parsed.error.issues[0]?.message ??
          "Check the song details and try again.",
      );
      return;
    }

    submitGuardRef.current = true;
    setIsSaving(true);
    setFeedback(null);
    try {
      await createSavedSong(parsed.data, user.id, idempotencyKey);
      setHasSaved(true);
      clearPendingSavedSong();
      await queryClient.invalidateQueries({
        queryKey: ["saved-songs", user.id],
      });
      toast.success(`${parsed.data.songTitle} added`);
      setFeedback("Song saved to your library.");
      onSaved?.();
    } catch (error) {
      submitGuardRef.current = false;
      setFeedback(savedSongErrorFeedback(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function runSmartFill() {
    if (!song.sourceUrl || validateSongUrl(song.sourceUrl).status !== "valid") {
      setFeedback(
        "This result does not have a valid YouTube link to fill from.",
      );
      return;
    }
    setIsSmartFilling(true);
    setFeedback(null);
    try {
      const metadata = await fetchYouTubeMetadata(song.sourceUrl);
      const suggestion = suggestYouTubeSong(metadata.title, metadata.author_name);
      setTitle(suggestion.title);
      if (suggestion.artist) setArtist(suggestion.artist);
      if (suggestion.needsReview) setFeedback("Check the suggested song title before saving.");
    } catch {
      setFeedback(
        "We could not read the YouTube title. Try again or enter it manually.",
      );
    } finally {
      setIsSmartFilling(false);
      setConfirmingSmartFill(false);
    }
  }

  if (status === "accessDenied") {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Saving is unavailable for this Google account.
      </p>
    );
  }

  if (!isOpen) {
    if (hasSaved) {
      return (
        <div>
          <p role="status" className="text-sm text-muted-foreground">
            Song saved to your library.
          </p>
          <Button asChild type="button" variant="secondary" className="mt-3">
            <Link to="/saved-songs">View Saved Songs</Link>
          </Button>
        </div>
      );
    }

    return (
      <div>
        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={() => void beginSave()}
          disabled={status === "loading" || apiReadiness === "warming"}
        >
          {status === "loading"
            ? "Checking saved library…"
            : apiReadiness === "warming"
              ? "Preparing sign-in…"
              : "Save key"}
        </Button>
        {feedback ? (
          <p role="status" className="mt-3 text-sm text-muted-foreground">
            {feedback}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-xl border border-border bg-background/50 p-5"
    >
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
        Save this estimate
      </p>
      <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-foreground">
        Add it to your library
      </h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Detected key: {song.keyTonic} {song.mode}. You can edit it later in
        Saved Songs.
      </p>
      <div className="mt-5">
        <Label htmlFor="analysis-song-title">Song title</Label>
        <Input
          id="analysis-song-title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setFeedback(null);
          }}
          className="mt-2"
          maxLength={200}
          autoComplete="off"
          disabled={hasSaved}
          aria-invalid={
            feedback?.startsWith("Enter a song title.") ? true : undefined
          }
        />
      </div>
      <div className="mt-5">
        <Label htmlFor="analysis-song-artist">Artist</Label>
        <Input
          id="analysis-song-artist"
          value={artist}
          onChange={(event) => {
            setArtist(event.target.value);
            setFeedback(null);
          }}
          className="mt-2"
          maxLength={200}
          autoComplete="off"
          disabled={hasSaved}
        />
      </div>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="mt-3"
        onClick={() =>
          title.trim() ? setConfirmingSmartFill(true) : void runSmartFill()
        }
        disabled={isSmartFilling || hasSaved}
      >
        {isSmartFilling ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : (
          <WandSparkles aria-hidden="true" />
        )}{" "}
        {isSmartFilling ? "Filling…" : "Smart fill"}
      </Button>
      {feedback ? (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          {feedback}
        </p>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-3">
        <Button type="submit" disabled={isSaving || hasSaved}>
          {isSaving
            ? "Saving…"
            : hasSaved
              ? "Saved to library"
              : "Save to library"}
        </Button>
        {hasSaved ? (
          <Button asChild type="button" variant="secondary">
            <Link to="/saved-songs">View Saved Songs</Link>
          </Button>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          onClick={cancel}
          disabled={isSaving}
        >
          {hasSaved ? "Close" : "Cancel"}
        </Button>
      </div>
      <Dialog open={confirmingSmartFill} onOpenChange={setConfirmingSmartFill}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Replace song title?</DialogTitle>
            <DialogDescription>
              Smart fill will replace the title and artist with details from the
              YouTube link.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setConfirmingSmartFill(false)}
            >
              Keep my title
            </Button>
            <Button type="button" onClick={() => void runSmartFill()}>
              Replace with Smart fill
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}

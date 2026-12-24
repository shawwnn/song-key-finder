import { useState, type FormEvent } from "react";
import { PublishLegacySavedSong } from "./PublishLegacySavedSong";
import { ExternalLink, LoaderCircle, Pencil, RefreshCw, Trash2, WandSparkles } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SongTitlePreview } from "@/components/song-selection/SongTitlePreview";
import { Label } from "@/components/ui/label";
import { KEY_MODES, KEY_TONICS, savedSongInputSchema, type SavedSong } from "@/lib/saved-song";
import { savedSongErrorFeedback } from "@/lib/saved-song-error";
import {
  deleteSavedSong,
  listSavedSongs,
  updateSavedSong,
} from "@/lib/saved-songs-repository";
import { fetchYouTubeMetadata, fetchYouTubeTitle } from "@/lib/youtube-title";
import { validateSongUrl } from "@/lib/validate-song-url";
import { suggestYouTubeSong } from "@shared/youtube-song-suggestion";

interface FormValues {
  songTitle: string;
  artist: string;
  keyTonic: string;
  mode: string;
  sourceUrl: string;
}

type FieldErrors = Partial<Record<keyof FormValues, string>>;

function formValues(song: SavedSong): FormValues {
  return {
    songTitle: song.songTitle,
    artist: song.artist ?? "",
    keyTonic: song.keyTonic,
    mode: song.mode || "Major",
    sourceUrl: song.sourceUrl ?? "",
  };
}

function EditSongForm({ song, onDone }: { song: SavedSong; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<FormValues>(() => formValues(song));
  const [keepSpelling, setKeepSpelling] = useState(Boolean(song.titleSpellingOverride));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSmartFilling, setIsSmartFilling] = useState(false);
  const [confirmingSmartFill, setConfirmingSmartFill] = useState(false);

  function updateValue(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFeedback(null);
  }

  async function runSmartFill() {
    const validation = validateSongUrl(values.sourceUrl);
    if (validation.status !== "valid") {
      setFeedback("Enter a valid YouTube video URL before using Smart fill.");
      return;
    }
    setIsSmartFilling(true);
    setFeedback(null);
    const startedAt = Date.now();
    try {
      const metadata = await fetchYouTubeMetadata(values.sourceUrl);
      const remaining = Math.max(0, 1000 - (Date.now() - startedAt));
      if (remaining) await new Promise((resolve) => setTimeout(resolve, remaining));
      const suggestion = suggestYouTubeSong(metadata.title, metadata.author_name);
      if (suggestion.needsReview) setFeedback("Check the suggested song title before saving.");
      setKeepSpelling(false);
      setValues((current) => ({
        ...current,
        songTitle: suggestion.title,
        artist: suggestion.artist || current.artist,
      }));
    } catch {
      setFeedback("We could not read the YouTube title. Try again or enter the details manually.");
    } finally {
      setIsSmartFilling(false);
    }
  }

  function handleSmartFill() {
    if (values.songTitle.trim() || values.artist.trim()) {
      setConfirmingSmartFill(true);
      return;
    }
    void runSmartFill();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = savedSongInputSchema.safeParse({
      ...values,
      ...(keepSpelling || song.titleSpellingOverride !== undefined ? { titleSpellingOverride: keepSpelling } : {}),
    });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FormValues | undefined;
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    setFeedback(null);
    try {
      await updateSavedSong(song.id, parsed.data);
      await queryClient.invalidateQueries({ queryKey: ["saved-songs"] });
      toast.success(`${parsed.data.songTitle} updated`);
      onDone();
    } catch (error) {
      setFeedback(savedSongErrorFeedback(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 rounded-xl border border-border bg-background/50 p-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Label htmlFor={`song-title-${song.id}`}>Song title</Label>
        <Input id={`song-title-${song.id}`} value={values.songTitle} onChange={(event) => updateValue("songTitle", event.target.value)} aria-invalid={Boolean(errors.songTitle)} className="mt-2" maxLength={200} autoComplete="off" />
        {errors.songTitle ? <p className="mt-2 text-sm text-destructive">{errors.songTitle}</p> : null}
        <div className="mt-2">
          <SongTitlePreview title={values.songTitle} keepSpelling={keepSpelling} onKeepSpelling={setKeepSpelling}
            unchanged={values.songTitle === song.songTitle && keepSpelling === Boolean(song.titleSpellingOverride)} />
        </div>
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`artist-${song.id}`}>Artist <span className="text-muted-foreground">(optional)</span></Label>
        <Input id={`artist-${song.id}`} value={values.artist} onChange={(event) => updateValue("artist", event.target.value)} aria-invalid={Boolean(errors.artist)} className="mt-2" maxLength={200} autoComplete="off" />
        {errors.artist ? <p className="mt-2 text-sm text-destructive">{errors.artist}</p> : null}
      </div>
      <div>
        <Label htmlFor={`key-tonic-${song.id}`}>Key</Label>
        <select id={`key-tonic-${song.id}`} value={values.keyTonic} onChange={(event) => updateValue("keyTonic", event.target.value)} aria-invalid={Boolean(errors.keyTonic)} className="mt-2 flex h-12 w-full rounded-lg border border-input bg-background px-4 text-base text-foreground transition-colors focus-visible:border-ring focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/60 aria-[invalid=true]:border-destructive">
          <option value="">Choose key</option>
          {KEY_TONICS.map((tonic) => <option key={tonic} value={tonic}>{tonic}</option>)}
        </select>
        {errors.keyTonic ? <p className="mt-2 text-sm text-destructive">{errors.keyTonic}</p> : null}
      </div>
      <div>
        <Label htmlFor={`mode-${song.id}`}>Mode</Label>
        <select id={`mode-${song.id}`} value={values.mode} onChange={(event) => updateValue("mode", event.target.value)} aria-invalid={Boolean(errors.mode)} className="mt-2 flex h-12 w-full rounded-lg border border-input bg-background px-4 text-base text-foreground transition-colors focus-visible:border-ring focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/60 aria-[invalid=true]:border-destructive">
          <option value="">Choose mode</option>
          {KEY_MODES.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
        </select>
        {errors.mode ? <p className="mt-2 text-sm text-destructive">{errors.mode}</p> : null}
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`source-url-${song.id}`}>YouTube URL <span className="text-muted-foreground">(optional)</span></Label>
        <Input id={`source-url-${song.id}`} type="url" value={values.sourceUrl} onChange={(event) => updateValue("sourceUrl", event.target.value)} aria-invalid={Boolean(errors.sourceUrl)} className="mt-2" placeholder="https://www.youtube.com/watch?v=…" autoComplete="off" />
        {errors.sourceUrl ? <p className="mt-2 text-sm text-destructive">{errors.sourceUrl}</p> : null}
        <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={handleSmartFill} disabled={isSmartFilling}>
          {isSmartFilling ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <WandSparkles aria-hidden="true" />} {isSmartFilling ? "Filling…" : "Smart fill"}
        </Button>
        <AlertDialog open={confirmingSmartFill} onOpenChange={setConfirmingSmartFill}>
          <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Replace title and artist?</AlertDialogTitle><AlertDialogDescription>Smart fill will replace what you&apos;ve typed in Title and Artist with details from the YouTube link.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Keep my text</AlertDialogCancel><AlertDialogAction onClick={() => void runSmartFill()}>Replace with Smart fill</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      {feedback ? <p role="status" className="sm:col-span-2 text-sm text-destructive">{feedback}</p> : null}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Button type="submit" size="sm" disabled={isSaving}>{isSaving ? "Saving…" : "Save changes"}</Button>
        <Button type="button" variant="ghost" size="sm" disabled={isSaving} onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}

function SongRow({ song, userId, posterName }: {
  song: SavedSong;
  userId: string;
  posterName: string;
}) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const youtubeValidation = song.sourceUrl ? validateSongUrl(song.sourceUrl) : null;
  const titleQuery = useQuery({
    queryKey: ["youtube-title", youtubeValidation?.status === "valid" ? youtubeValidation.videoId : null],
    queryFn: () => fetchYouTubeTitle(song.sourceUrl!),
    enabled: youtubeValidation?.status === "valid",
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });

  async function handleDelete() {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteSavedSong(song.id);
      await queryClient.invalidateQueries({ queryKey: ["saved-songs", userId] });
      toast.success(`${song.songTitle} deleted`);
    } catch {
      setDeleteError("We could not delete your song. Try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  if (isEditing) {
    return <li className="border-b border-border py-5 last:border-b-0"><EditSongForm song={song} onDone={() => setIsEditing(false)} /></li>;
  }

  const modeLabel = song.mode === "Major" ? "Maj" : "Min";

  return (
    <li className="flex flex-col gap-3 border-b border-border py-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex min-w-0 items-center gap-4">
        <span className="flex shrink-0 items-baseline gap-2" aria-label={`${song.keyTonic} ${song.mode}`}>
          <span className="font-display text-2xl font-semibold leading-none tracking-tight text-primary">
            {song.keyTonic.charAt(0)}
            {song.keyTonic.length > 1 ? song.keyTonic.slice(1) : null}
          </span>
          <span className="font-display text-lg font-medium text-primary">{modeLabel}</span>
        </span>
        <div className="min-w-0">
          <div className="min-w-0">
            <p className="break-words font-medium text-foreground">{song.songTitle}</p>
            {song.artist ? <p className="break-words text-sm text-muted-foreground">{song.artist}</p> : null}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {song.sourceUrl ? <Tooltip>
          <TooltipTrigger asChild>
            <a href={song.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-1 rounded-sm text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">YouTube <ExternalLink className="size-3" aria-hidden="true" /><span className="sr-only">link (opens in a new tab)</span></a>
          </TooltipTrigger>
          <TooltipContent>{titleQuery.isPending ? "Loading title…" : titleQuery.data ?? "Title unavailable"}</TooltipContent>
        </Tooltip> : null}
        <PublishLegacySavedSong song={song} userId={userId} posterName={posterName} />
        <Button type="button" variant="secondary" size="sm" aria-label={`Edit ${song.songTitle}`} onClick={() => setIsEditing(true)}><Pencil aria-hidden="true" /> Edit</Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="ghost" size="sm" aria-label={`Delete ${song.songTitle}`} disabled={isDeleting}><Trash2 aria-hidden="true" /> Delete</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this saved song?</AlertDialogTitle>
              <AlertDialogDescription>“{song.songTitle}” will be permanently removed from your library. This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => void handleDelete()} disabled={isDeleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{isDeleting ? "Deleting…" : "Delete song"}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      {deleteError ? <p role="status" className="text-sm text-destructive sm:col-span-2">{deleteError}</p> : null}
    </li>
  );
}

export function SavedSongsList({ userId, posterName = "Community member" }: {
  userId: string;
  posterName?: string;
}) {
  const query = useQuery({ queryKey: ["saved-songs", userId], queryFn: listSavedSongs, retry: false });
  if (query.isPending) return <p className="mt-10 text-sm text-muted-foreground">Loading your saved songs…</p>;
  if (query.isError) return <div className="mt-10 rounded-2xl border border-destructive/40 bg-card p-5 sm:p-6"><p className="font-medium text-foreground">We could not load your saved songs.</p><p className="mt-2 text-sm leading-6 text-muted-foreground">Your existing songs are unchanged. Try again when you are ready.</p><Button variant="secondary" size="sm" className="mt-4" onClick={() => void query.refetch()}><RefreshCw aria-hidden="true" /> Retry</Button></div>;
  if (!query.data.length) return <div className="mt-10 rounded-2xl border border-border bg-card p-5 sm:p-8"><h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">No saved songs yet</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Add a song manually to start your personal key library.</p></div>;
  return (
    <section className="mt-10 max-w-2xl" aria-labelledby="saved-songs-heading">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Your songs
        </p>
        <h2 id="saved-songs-heading" className="mt-2 font-display text-2xl font-semibold">
          Saved keys
        </h2>
      </div>
      <ul className="mt-4 rounded-2xl border border-border bg-card px-5 sm:px-8">
        {query.data.map((song) => (
          <SongRow key={song.id} song={song} userId={userId} posterName={posterName} />
        ))}
      </ul>
    </section>
  );
}

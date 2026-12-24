import { useRef, useState, type FormEvent } from "react";
import { LoaderCircle, WandSparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { SongTitlePreview } from "@/components/song-selection/SongTitlePreview";
import { Label } from "@/components/ui/label";
import { KEY_MODES, KEY_TONICS, savedSongInputSchema } from "@/lib/saved-song";
import { createIdempotencyKey } from "@/lib/idempotency";
import { savedSongErrorFeedback } from "@/lib/saved-song-error";
import { createSavedSong } from "@/lib/saved-songs-repository";
import { fetchYouTubeMetadata } from "@/lib/youtube-title";
import { validateSongUrl } from "@/lib/validate-song-url";
import { suggestYouTubeSong } from "@shared/youtube-song-suggestion";

interface FormValues {
  songTitle: string;
  artist: string;
  keyTonic: string;
  mode: string;
  sourceUrl: string;
}

const initialValues: FormValues = {
  songTitle: "",
  artist: "",
  keyTonic: "",
  mode: "Major",
  sourceUrl: "",
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;

interface AddSavedSongFormProps {
  userId: string;
  onSaved?: () => void;
  createSong?: typeof createSavedSong;
}

export function AddSavedSongForm({
  userId,
  onSaved,
  createSong = createSavedSong,
}: AddSavedSongFormProps) {
  const idempotencyKey = useRef(createIdempotencyKey());
  const [values, setValues] = useState<FormValues>(initialValues);
  const [keepSpelling, setKeepSpelling] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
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
      const next = suggestYouTubeSong(metadata.title, metadata.author_name);
      if (next.needsReview) setFeedback("Check the suggested song title before saving.");
      setKeepSpelling(false);
      setValues((current) => {
        const nextValues = { ...current };
        nextValues.songTitle = next.title;
        if (next.artist) nextValues.artist = next.artist;
        return nextValues;
      });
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
    setFeedback(null);

    const parsed = savedSongInputSchema.safeParse({
      ...values, ...(keepSpelling ? { titleSpellingOverride: true } : {}),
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
    try {
      await createSong(parsed.data, userId, idempotencyKey.current);
      setValues(initialValues);
      setKeepSpelling(false);
      idempotencyKey.current = createIdempotencyKey();
      setErrors({});
      setFeedback("Song saved to your library.");
      toast.success(`${parsed.data.songTitle} added`);
      onSaved?.();
    } catch (error) {
      setFeedback(savedSongErrorFeedback(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-10 max-w-2xl rounded-2xl border border-border bg-card p-5 sm:p-8">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">Add manually</p>
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">Add a song key</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Save a song even when you do not have its YouTube link.</p>
      </div>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="source-url">YouTube URL <span className="text-muted-foreground">(optional)</span></Label>
          <Input id="source-url" type="url" value={values.sourceUrl} onChange={(event) => updateValue("sourceUrl", event.target.value)} aria-invalid={Boolean(errors.sourceUrl)} className="mt-2" placeholder="https://www.youtube.com/watch?v=…" autoComplete="off" />
          {errors.sourceUrl ? <p className="mt-2 text-sm text-destructive">{errors.sourceUrl}</p> : <p className="mt-2 text-sm text-muted-foreground">Leave blank if you only want to remember the key.</p>}
          <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={handleSmartFill} disabled={isSmartFilling}>
            {isSmartFilling ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <WandSparkles aria-hidden="true" />} {isSmartFilling ? "Filling…" : "Smart fill"}
          </Button>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="song-title">Song title</Label>
          <Input
            id="song-title"
            value={values.songTitle}
            onChange={(event) => updateValue("songTitle", event.target.value)}
            aria-invalid={Boolean(errors.songTitle)}
            aria-describedby={errors.songTitle ? "song-title-error" : undefined}
            className="mt-2"
            maxLength={200}
            autoComplete="off"
          />
          {errors.songTitle ? <p id="song-title-error" className="mt-2 text-sm text-destructive">{errors.songTitle}</p> : null}
          <div className="mt-2">
            <SongTitlePreview title={values.songTitle} keepSpelling={keepSpelling} onKeepSpelling={setKeepSpelling} />
          </div>
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="artist">Artist <span className="text-muted-foreground">(optional)</span></Label>
          <Input id="artist" value={values.artist} onChange={(event) => updateValue("artist", event.target.value)} aria-invalid={Boolean(errors.artist)} className="mt-2" maxLength={200} autoComplete="off" />
          {errors.artist ? <p className="mt-2 text-sm text-destructive">{errors.artist}</p> : null}
        </div>

        <div>
          <Label htmlFor="key-tonic">Key</Label>
          <select
            id="key-tonic"
            value={values.keyTonic}
            onChange={(event) => updateValue("keyTonic", event.target.value)}
            aria-invalid={Boolean(errors.keyTonic)}
            aria-describedby={errors.keyTonic ? "key-tonic-error" : undefined}
            className="mt-2 flex h-12 w-full rounded-lg border border-input bg-background px-4 text-base text-foreground transition-colors focus-visible:border-ring focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/60 aria-[invalid=true]:border-destructive"
          >
            <option value="">Choose key</option>
            {KEY_TONICS.map((tonic) => <option key={tonic} value={tonic}>{tonic}</option>)}
          </select>
          {errors.keyTonic ? <p id="key-tonic-error" className="mt-2 text-sm text-destructive">{errors.keyTonic}</p> : null}
        </div>

        <div>
          <Label htmlFor="mode">Mode</Label>
          <select
            id="mode"
            value={values.mode}
            onChange={(event) => updateValue("mode", event.target.value)}
            aria-invalid={Boolean(errors.mode)}
            aria-describedby={errors.mode ? "mode-error" : undefined}
            className="mt-2 flex h-12 w-full rounded-lg border border-input bg-background px-4 text-base text-foreground transition-colors focus-visible:border-ring focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring/60 aria-[invalid=true]:border-destructive"
          >
            <option value="">Choose mode</option>
            {KEY_MODES.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
          </select>
          {errors.mode ? <p id="mode-error" className="mt-2 text-sm text-destructive">{errors.mode}</p> : null}
        </div>

      </div>

      {feedback ? <p role="status" className="mt-5 text-sm text-muted-foreground">{feedback}</p> : null}
      <Button type="submit" size="lg" disabled={isSaving} className="mt-7 w-full sm:w-auto">
        {isSaving ? "Saving…" : "Save song"}
      </Button>
      <AlertDialog open={confirmingSmartFill} onOpenChange={setConfirmingSmartFill}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Replace title and artist?</AlertDialogTitle><AlertDialogDescription>Smart fill will replace what you&apos;ve typed in Title and Artist with details from the YouTube link.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Keep my text</AlertDialogCancel><AlertDialogAction onClick={() => void runSmartFill()}>Replace with Smart fill</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
}

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KEY_MODES, KEY_TONICS, savedSongInputSchema } from "@/lib/saved-song";
import {
  createSavedSong,
  SavedSongsRequestError,
  SavedSongsUnavailableError,
} from "@/lib/saved-songs-repository";

interface FormValues {
  songTitle: string;
  keyTonic: string;
  mode: string;
  sourceUrl: string;
}

const initialValues: FormValues = {
  songTitle: "",
  keyTonic: "",
  mode: "",
  sourceUrl: "",
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;

export function AddSavedSongForm({ userId, onSaved }: { userId: string; onSaved?: () => void }) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  function updateValue(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFeedback(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const parsed = savedSongInputSchema.safeParse(values);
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
      await createSavedSong(parsed.data, userId);
      setValues(initialValues);
      setErrors({});
      setFeedback("Song saved to your library.");
      toast.success(`${parsed.data.songTitle} added`);
      onSaved?.();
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

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-10 max-w-2xl rounded-2xl border border-border bg-card p-5 sm:p-8">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">Add manually</p>
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">Add a song key</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Save a song even when you do not have its YouTube link.</p>
      </div>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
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

        <div className="sm:col-span-2">
          <Label htmlFor="source-url">YouTube URL <span className="text-muted-foreground">(optional)</span></Label>
          <Input
            id="source-url"
            type="url"
            value={values.sourceUrl}
            onChange={(event) => updateValue("sourceUrl", event.target.value)}
            aria-invalid={Boolean(errors.sourceUrl)}
            aria-describedby={errors.sourceUrl ? "source-url-error" : "source-url-help"}
            className="mt-2"
            placeholder="https://www.youtube.com/watch?v=…"
            autoComplete="off"
          />
          {errors.sourceUrl ? <p id="source-url-error" className="mt-2 text-sm text-destructive">{errors.sourceUrl}</p> : <p id="source-url-help" className="mt-2 text-sm text-muted-foreground">Leave blank if you only want to remember the key.</p>}
        </div>
      </div>

      {feedback ? <p role="status" className="mt-5 text-sm text-muted-foreground">{feedback}</p> : null}
      <Button type="submit" size="lg" disabled={isSaving} className="mt-7 w-full sm:w-auto">
        {isSaving ? "Saving…" : "Save song"}
      </Button>
    </form>
  );
}

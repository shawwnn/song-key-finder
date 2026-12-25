import { useRef, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SongTitlePreview } from "@/components/song-selection/SongTitlePreview";
import { Label } from "@/components/ui/label";
import { createIdempotencyKey } from "@/lib/idempotency";
import { KEY_MODES, KEY_TONICS, savedSongInputSchema, type SavedSong } from "@/lib/saved-song";
import { savedSongErrorFeedback } from "@/lib/saved-song-error";
import { updateSavedSongAsAdmin } from "@/lib/admin-saved-songs-repository";

interface FormValues {
  songTitle: string;
  artist: string;
  keyTonic: string;
  mode: string;
  sourceUrl: string;
}

type FieldErrors = Partial<Record<keyof FormValues, string>>;

function valuesFromSong(song: SavedSong): FormValues {
  return {
    songTitle: song.songTitle,
    artist: song.artist ?? "",
    keyTonic: song.keyTonic,
    mode: song.mode,
    sourceUrl: song.sourceUrl ?? "",
  };
}

export function AdminSavedSongEditForm({ song, onDone }: { song: SavedSong; onDone: () => void }) {
  const queryClient = useQueryClient();
  const operationId = useRef<string | null>(null);
  const [values, setValues] = useState(() => valuesFromSong(song));
  const [keepSpelling, setKeepSpelling] = useState(Boolean(song.titleSpellingOverride));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function update(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFeedback(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = savedSongInputSchema.safeParse({
      ...values,
      ...(keepSpelling || song.titleSpellingOverride !== undefined ? { titleSpellingOverride: keepSpelling } : {}),
    });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FormValues | undefined;
        if (field && !next[field]) next[field] = issue.message;
      }
      setErrors(next);
      return;
    }

    setIsSaving(true);
    setFeedback(null);
    try {
      operationId.current ??= createIdempotencyKey();
      await updateSavedSongAsAdmin(song.id, parsed.data, operationId.current);
      await queryClient.invalidateQueries({ queryKey: ["admin-saved-songs"] });
      toast.success(`${parsed.data.songTitle} updated for ${song.userId.slice(0, 8)}`);
      operationId.current = null;
      onDone();
    } catch (error) {
      setFeedback(savedSongErrorFeedback(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-4 rounded-xl border border-border bg-background/50 p-4 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <Label htmlFor={`admin-title-${song.id}`}>Song title</Label>
        <Input
          id={`admin-title-${song.id}`}
          value={values.songTitle}
          onChange={(event) => update("songTitle", event.target.value)}
          maxLength={200}
          className="mt-2"
        />
        {errors.songTitle ? <p className="mt-2 text-sm text-destructive">{errors.songTitle}</p> : null}
        <div className="mt-2">
          <SongTitlePreview title={values.songTitle} keepSpelling={keepSpelling} onKeepSpelling={setKeepSpelling}
            unchanged={values.songTitle === song.songTitle && keepSpelling === Boolean(song.titleSpellingOverride)} />
        </div>
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`admin-artist-${song.id}`}>Artist</Label>
        <Input
          id={`admin-artist-${song.id}`}
          value={values.artist}
          onChange={(event) => update("artist", event.target.value)}
          maxLength={200}
          className="mt-2"
        />
        {errors.artist ? <p className="mt-2 text-sm text-destructive">{errors.artist}</p> : null}
      </div>
      <div>
        <Label htmlFor={`admin-key-${song.id}`}>Key</Label>
        <select
          id={`admin-key-${song.id}`}
          value={values.keyTonic}
          onChange={(event) => update("keyTonic", event.target.value)}
          className="mt-2 flex h-12 w-full rounded-lg border border-input bg-background px-4 text-base text-foreground"
        >
          {KEY_TONICS.map((tonic) => (
            <option key={tonic} value={tonic}>{tonic}</option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor={`admin-mode-${song.id}`}>Mode</Label>
        <select
          id={`admin-mode-${song.id}`}
          value={values.mode}
          onChange={(event) => update("mode", event.target.value)}
          className="mt-2 flex h-12 w-full rounded-lg border border-input bg-background px-4 text-base text-foreground"
        >
          {KEY_MODES.map((mode) => (
            <option key={mode} value={mode}>{mode}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`admin-url-${song.id}`}>YouTube URL</Label>
        <Input
          id={`admin-url-${song.id}`}
          value={values.sourceUrl}
          onChange={(event) => update("sourceUrl", event.target.value)}
          className="mt-2"
        />
        {errors.sourceUrl ? <p className="mt-2 text-sm text-destructive">{errors.sourceUrl}</p> : null}
      </div>
      {feedback ? (
        <p role="status" className="sm:col-span-2 text-sm text-destructive">{feedback}</p>
      ) : null}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Button type="submit" size="sm" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save admin edit"}
        </Button>
        <Button type="button" variant="ghost" size="sm" disabled={isSaving} onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

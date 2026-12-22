import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { useSavedSongDetails } from "@/lib/use-saved-song-details";

export function SavedSongDetailFields({
  editor,
}: {
  editor: ReturnType<typeof useSavedSongDetails>;
}) {
  return (
    <div className="space-y-2">
      <label>
        Key (optional)
        <Input
          value={editor.key}
          maxLength={12}
          onChange={(e) => editor.setKey(e.target.value)}
        />
      </label>
      <label>
        YouTube link (optional)
        <Input
          value={editor.url}
          maxLength={2048}
          onChange={(e) => editor.setUrl(e.target.value)}
        />
      </label>
      <Button
        type="button"
        disabled={editor.busy}
        onClick={() => void editor.save()}
      >
        Save details
      </Button>
    </div>
  );
}

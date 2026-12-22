import { Button } from "@/components/ui/button";
import {
  useSavedSongDetails,
  type SavedDetails,
} from "@/lib/use-saved-song-details";
import { SavedSongDetailFields } from "./SavedSongDetailFields";

export function SavedSongDetailsEditor(props: {
  title: string;
  songKey?: string;
  url?: string;
  onSave: (details: SavedDetails) => Promise<void>;
}) {
  const editor = useSavedSongDetails(props.title, props, props.onSave);
  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-expanded={editor.open}
        onClick={editor.toggle}
      >
        {editor.open ? "Cancel edit" : "Edit saved details"}
      </Button>
      {editor.open && <SavedSongDetailFields editor={editor} />}
      {editor.error && <p role="alert">{editor.error}</p>}
    </div>
  );
}

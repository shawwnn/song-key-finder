import { useEffect, useRef } from "react";
import type { SetlistSong, SetlistSection } from "@shared/weekly-setlist-edit";
import { useSharedSongLeaderEditor } from "@/lib/use-shared-song-leader-editor";
import { Button } from "@/components/ui/button";
import { SongLeaderSelect } from "./SongLeaderSelect";
import { SharedSongWarning } from "./SharedSongWarning";

export function SharedSongLeaderEditor({ setlistId, section, song, onSaved, openRequest = 0, menuOnly = false }: {
  setlistId: string; section: SetlistSection; song: SetlistSong; onSaved: () => void; openRequest?: number; menuOnly?: boolean;
}) {
  const editor = useSharedSongLeaderEditor(setlistId, song, onSaved);
  const lastRequest = useRef(openRequest);
  useEffect(() => {
    if (openRequest !== lastRequest.current && openRequest && !editor.open) editor.toggle();
    lastRequest.current = openRequest;
  }, [openRequest, editor]);
  return (
    <div className="space-y-2">
      {(!menuOnly || editor.open) && <Button type="button" variant="outline" disabled={editor.busy} onClick={editor.toggle}>
        {editor.open ? "Cancel leader edit" : "Edit Song Leader"}
      </Button>}
      {editor.open && <>
        <SongLeaderSelect setlistId={setlistId} section={section} choice={editor.choice} onChange={editor.setChoice} />
        <Button type="button" disabled={editor.busy} onClick={() => void editor.save()}>Save leader</Button>
      </>}
      {editor.error && <p role="alert">{editor.error}</p>}
      <SharedSongWarning {...editor.mutation} />
    </div>
  );
}

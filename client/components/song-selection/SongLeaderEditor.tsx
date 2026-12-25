import { Button } from "@/components/ui/button";
import type { SlotSongLeader, SongSection } from "@/lib/song-leader";
import { useEditSongLeader } from "@/lib/use-edit-song-leader";
import { SongLeaderSelect } from "./SongLeaderSelect";

export function SongLeaderEditor({
  setlistId,
  itemId,
  section,
  leader,
  onSaved,
}: {
  setlistId: string;
  itemId: string;
  section: SongSection;
  leader?: SlotSongLeader;
  onSaved: () => void;
}) {
  const editor = useEditSongLeader(setlistId, itemId, leader, onSaved);
  return (
    <div className="space-y-2">
      <Button
        type="button"
        disabled={editor.busy}
        aria-expanded={editor.open}
        onClick={editor.toggle}
      >
        {editor.open ? "Cancel leader edit" : "Edit Song Leader"}
      </Button>
      {editor.open && (
        <>
          <SongLeaderSelect
            setlistId={setlistId}
            section={section}
            choice={editor.choice}
            onChange={editor.setChoice}
          />
          <Button
            type="button"
            disabled={editor.busy}
            onClick={() => void editor.save()}
          >
            Save leader
          </Button>
        </>
      )}
      {editor.error && <p role="alert">{editor.error}</p>}
    </div>
  );
}

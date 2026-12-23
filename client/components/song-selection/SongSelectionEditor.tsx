import { useState } from "react";
import type { SongLeaderChoice, SongSection } from "@/lib/song-leader";
import { SongLeaderSelect } from "./SongLeaderSelect";
import type { SongMatch, SongSelection } from "@/lib/song-selection";
import { useSongEditor } from "@/lib/use-song-editor";
import { Button } from "@/components/ui/button";
import { SongEditorFields } from "./SongEditorFields";
import { SongTitlePreview } from "./SongTitlePreview";

export function SongSelectionEditor({
  setlistId,
  section,
  title,
  match,
  matches,
  onBack,
  onCancel,
  onSave,
}: {
  setlistId: string;
  section?: SongSection;
  title: string;
  match?: SongMatch;
  matches: SongMatch[];
  onBack: () => void;
  onCancel?: () => void;
  onSave: (selection: SongSelection) => Promise<void>;
}) {
  const [keepSpelling, setKeepSpelling] = useState(false);
  const [leader, setLeader] = useState<SongLeaderChoice>({
    source: "suggested",
    memberId: null,
  });
  const editor = useSongEditor(setlistId, match?.preview ?? null, (selection) =>
    onSave(section ? { ...selection, leader } : selection),
  );
  return (
    <form
      className="space-y-3"
      data-setlist-draft="Song"
      data-original=""
      onSubmit={(event) => {
        event.preventDefault();
        void editor.submit(title, match?.songId, match ? undefined : keepSpelling);
      }}
    >
      <input type="hidden" name="draft" value={title} readOnly />
      <h4 className="text-xl font-bold sm:text-2xl">{title}</h4>
      <fieldset disabled={editor.busy} className="space-y-3">
        {!match && (
          <SongTitlePreview title={title} keepSpelling={keepSpelling} onKeepSpelling={setKeepSpelling} />
        )}
        <SongEditorFields
          editor={editor}
          setlistId={setlistId}
          match={match}
          matches={matches}
        />
        {section && (
          <SongLeaderSelect
            setlistId={setlistId}
            section={section}
            choice={leader}
            onChange={setLeader}
            collapsed
          />
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Save song</Button>
          <Button type="button" variant="ghost" onClick={onBack}>
            Back
          </Button>
          {onCancel && (
            <Button type="button" variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
          )}
        </div>
      </fieldset>
      {editor.error && <p role="alert">{editor.error}</p>}
    </form>
  );
}

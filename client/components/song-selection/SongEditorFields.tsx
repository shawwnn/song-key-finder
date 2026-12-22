import type { SongMatch } from "@/lib/song-selection";
import type { useSongEditor } from "@/lib/use-song-editor";
import { SongSelectionFields } from "./SongSelectionFields";
import { SongHistoryBrowser } from "./SongHistoryBrowser";
import { SongExactConfirmation } from "./SongExactConfirmation";

export function SongEditorFields(props: {
  editor: ReturnType<typeof useSongEditor>;
  setlistId: string;
  match?: SongMatch;
  matches: SongMatch[];
}) {
  const { editor, setlistId, match, matches } = props;
  return (
    <>
      <SongSelectionFields fields={editor.fields} onChange={editor.change} />
      {match && (
        <SongHistoryBrowser
          setlistId={setlistId}
          songId={match.songId}
          title={match.title}
          onSelect={editor.selectVersion}
        />
      )}
      {editor.confirmation.matches.length > 0 && (
        <SongExactConfirmation
          matches={editor.confirmation.matches}
          songs={matches}
          onReuse={(choice) => void editor.choose(choice)}
          onKeep={() => void editor.choose()}
          onCancel={editor.confirmation.cancel}
        />
      )}
    </>
  );
}

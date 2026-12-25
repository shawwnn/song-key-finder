import type { SongMatch } from "@/lib/song-selection";
import type { ReactNode } from "react";
import type { useSongEditor } from "@/lib/use-song-editor";
import { SongSelectionFields } from "./SongSelectionFields";
import { SongExactConfirmation } from "./SongExactConfirmation";

export function SongEditorFields(props: {
  editor: ReturnType<typeof useSongEditor>;
  match?: SongMatch;
  matches: SongMatch[];
  smartFill?: ReactNode;
  title?: ReactNode;
}) {
  const { editor, match, matches, smartFill, title } = props;
  return (
    <>
      <SongSelectionFields fields={editor.fields} onChange={editor.change}
        smartFill={smartFill} title={title} />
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

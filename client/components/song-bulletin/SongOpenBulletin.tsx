import { Button } from "@/components/ui/button";
import { useSongBulletin } from "@/lib/use-song-bulletin";
import { SongConcernList } from "./SongConcernList";
import { SongDuplicateCompare } from "./SongDuplicateCompare";

export function SongOpenBulletin() {
  const state = useSongBulletin();
  return (
    <div className="space-y-6">
      {state.concerns.isLoading && <p role="status">Loading concerns…</p>}
      {state.concerns.isError && (
        <p role="alert">Could not load concerns. Please refresh.</p>
      )}
      {state.concerns.data?.length === 0 && (
        <p>No open concerns on this page.</p>
      )}
      {state.concerns.data && (
        <SongConcernList
          concerns={state.concerns.data}
          selected={state.selected}
          select={state.setSelected}
          offset={state.offset}
          page={state.page}
        />
      )}
      <Button variant="outline" onClick={() => void state.refresh()}>
        Refresh bulletin
      </Button>
      {state.selected && state.preview.isLoading && (
        <p role="status">Loading preview…</p>
      )}
      {state.preview.isError && <p role="alert">Could not load the preview.</p>}
      {state.selected && state.preview.data && (
        <SongDuplicateCompare
          key={state.preview.data.id + state.preview.data.token}
          preview={state.preview.data}
          onDone={state.refresh}
          onCorrection={() => void state.preview.refetch()}
        />
      )}
    </div>
  );
}

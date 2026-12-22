import { useRef } from "react";
import { useMatch } from "react-router-dom";
import { SongHistoryProvider } from "@/components/song-selection/SongHistoryProvider";
import WeeklySetlist from "./WeeklySetlist";
import SongHistoryPage from "./SongHistoryPage";
import SetlistHistory from "./SetlistHistory";

function SetlistViews() {
  const history = useMatch("/weekly-setlist/history/:songId");
  const historyList = useMatch("/weekly-setlist/history");
  const service = useMatch("/weekly-setlist/:id");
  const previous = useRef<{ visited: boolean; id?: string }>({ visited: false });
  if (!history && !historyList) previous.current = { visited: true, id: service?.params.id };
  return (
    <>
      {previous.current.visited && (
        <div hidden={Boolean(history || historyList)}>
          <WeeklySetlist serviceId={previous.current.id} />
        </div>
      )}
      {history && <SongHistoryPage selectedSongId={history.params.songId} />}
      {historyList && <SetlistHistory />}
    </>
  );
}

export default function WeeklySetlistLayout() {
  return (
    <SongHistoryProvider>
      <SetlistViews />
    </SongHistoryProvider>
  );
}

import { Outlet, useMatch } from "react-router-dom";
import { SongHistoryProvider } from "@/components/song-selection/SongHistoryProvider";
import WeeklySetlist from "./WeeklySetlist";

function SetlistViews() {
  const history = useMatch("/weekly-setlist/history/:songId");
  return (
    <>
      <div hidden={Boolean(history)}>
        <WeeklySetlist />
      </div>
      {history && <Outlet />}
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

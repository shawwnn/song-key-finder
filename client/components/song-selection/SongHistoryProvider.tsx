import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  SongHistoryNavigation,
  type HistoryRequest,
} from "@/lib/song-history-navigation";
import type { SongHistoryEntry } from "@/lib/song-selection";

export function SongHistoryProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [request, setRequest] = useState<HistoryRequest | null>(null);
  useEffect(() => {
    if (!pathname.startsWith("/weekly-setlist/history/")) setRequest(null);
  }, [pathname]);
  function open(next: HistoryRequest) {
    setRequest(next);
    navigate(
      `/weekly-setlist/history/${encodeURIComponent(next.songId)}?setlist=${encodeURIComponent(next.setlistId)}`,
    );
  }
  function close() {
    if (request) navigate(-1);
    else navigate("/weekly-setlist", { replace: true });
  }
  function select(entry: SongHistoryEntry) {
    request?.onSelect?.(entry);
    close();
  }
  return (
    <SongHistoryNavigation.Provider value={{ request, open, close, select }}>
      {children}
    </SongHistoryNavigation.Provider>
  );
}

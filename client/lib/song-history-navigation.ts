import { createContext, useContext } from "react";
import type { SongHistoryEntry } from "./song-selection";

export interface HistoryRequest {
  setlistId: string;
  songId: string;
  title: string;
  onSelect?: (entry: SongHistoryEntry) => void;
}

export interface HistoryNavigation {
  request: HistoryRequest | null;
  open: (request: HistoryRequest) => void;
  close: () => void;
  select: (entry: SongHistoryEntry) => void;
}

export const SongHistoryNavigation = createContext<HistoryNavigation | null>(
  null,
);
export const useHistoryNavigation = () => useContext(SongHistoryNavigation);

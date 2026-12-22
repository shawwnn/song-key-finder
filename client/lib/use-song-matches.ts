import { useEffect, useState } from "react";
import type { SongMatch } from "./song-selection";
import { searchSongMatches } from "./song-selection-repository";

type SearchState = {
  query: string;
  matches: SongMatch[];
  error: string;
  loading: boolean;
};

export function useSongMatches(setlistId: string, text: string): SearchState {
  const query = text.trim();
  const [state, setState] = useState<SearchState>({
    query: "",
    matches: [],
    error: "",
    loading: false,
  });
  useEffect(() => {
    if (query.length < 2) return;
    let active = true;
    const timer = window.setTimeout(() => {
      setState({ query, matches: [], error: "", loading: true });
      void searchSongMatches(setlistId, query).then(
        (matches) =>
          active && setState({ query, matches, error: "", loading: false }),
        () =>
          active &&
          setState({
            query,
            matches: [],
            error: "Song search failed.",
            loading: false,
          }),
      );
    }, 400);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [setlistId, query]);
  if (query.length < 2)
    return { query, matches: [], error: "", loading: false };
  return state.query === query
    ? state
    : { query, matches: [], error: "", loading: true };
}

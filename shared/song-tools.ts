export type SongToolRead =
  | { action: "search"; query: string }
  | { action: "preview"; songs: string[] }
  | { action: "history"; song: string; offset: number }
  | { action: "match"; title: string; key: string; url: string }
  | { action: "leaders" };

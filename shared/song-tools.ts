export type SongToolRead =
  | { action: "search"; query: string }
  | { action: "preview"; songs: string[] }
  | { action: "history"; song: string; offset: number }
  | { action: "match"; title: string; key: string; url: string }
  | { action: "leaders" };

export type SongToolWrite =
  | { action: "remove"; item: string; version: string | null; confirmed: boolean }
  | {
      action: "save"; section: "praise" | "worship"; position: 1 | 2;
      selection: {
        title: string; songId?: string; versionId?: string; key?: string;
        youtubeUrl?: string; artist?: string; createNew?: boolean;
        titleSpellingOverride?: boolean;
      };
      expectedItem: string | null; expectedVersion: string | null;
      source: "suggested" | "manual" | null; leader: string | null; confirmed: boolean;
    }
  | {
      action: "leader"; item: string; source: "suggested" | "manual"; leader: string | null;
      expectedSource: "suggested" | "manual" | null; expectedLeader: string | null; confirmed: boolean;
    };

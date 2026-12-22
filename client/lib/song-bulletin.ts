export type DuplicateConcern = {
  concern_id: string;
  song_a: string;
  title_a: string;
  song_b: string;
  title_b: string;
  created_at: string;
};

export type SongVersion = {
  song_id: string;
  key: string | null;
  url: string | null;
  artist: string | null;
};

export type SongService = {
  song_id: string;
  setlist_id: string;
  section: string;
  position: number;
  service_date: string;
  team: string;
};

export type DuplicatePreview = {
  id: string;
  status: string;
  token: string;
  songs: { id: string; title: string }[];
  versions: SongVersion[];
  services: SongService[];
  service_count: number;
  team_count: number;
  repertoire_count: number;
  invalid_video_count: number;
  invalid_video_songs: string[];
  invalid_video_entries: {
    setlist_id: string;
    song_id: string;
    section: string;
    position: number;
  }[];
  conflicts: string[];
};

export type SongAudit = {
  audit_id: string;
  concern_id: string;
  action: "merged" | "dismissed" | "recovery_requested";
  occurred_at: string;
  recovery_requested: boolean;
};

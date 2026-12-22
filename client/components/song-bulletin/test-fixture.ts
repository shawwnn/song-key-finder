import type { DuplicatePreview } from "@/lib/song-bulletin";

export const previewFixture: DuplicatePreview = {
  id: "concern",
  status: "pending",
  token: "snapshot",
  songs: [
    { id: "first", title: "Amazing Grace" },
    { id: "second", title: "Amazing Grace" },
  ],
  versions: [
    {
      song_id: "second",
      key: "G",
      artist: "Artist",
      url: "https://youtu.be/abcdefghijk",
    },
  ],
  services: [],
  service_count: 2,
  team_count: 2,
  repertoire_count: 1,
  invalid_video_count: 0,
  invalid_video_songs: [],
  invalid_video_entries: [],
  conflicts: [],
};

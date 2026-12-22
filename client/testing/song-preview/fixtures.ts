import type { DuplicatePreview } from "@/lib/song-bulletin";
import type { SongMatch } from "@/lib/song-selection";

export const sampleTitle = "The Joy / Joy To The World";
export const sampleUrl = "https://youtu.be/EvZhBDkXiXs";
export const sampleMatches: SongMatch[] = [
  {
    songId: "00000201-0000-4000-8000-000000000201", title: sampleTitle, kind: "exact",
    preview: {
      itemId: "sample-slot", songId: "00000201-0000-4000-8000-000000000201", versionId: null,
      serviceDate: "2026-12-13", section: "praise", sectionLeader: "Rara", songLeader: "Kiro",
      key: "G", youtubeUrl: sampleUrl, artist: "Bayview Worship",
    },
  },
  {
    songId: "00000202-0000-4000-8000-000000000202", title: sampleTitle, kind: "exact",
    preview: null,
  },
];
export const sampleDuplicate: DuplicatePreview = {
  id: "sample", status: "pending", token: "sample",
  songs: sampleMatches.map(({ songId, title }) => ({ id: songId, title })),
  versions: [{ song_id: sampleMatches[0].songId, key: "G", url: sampleUrl, artist: "Bayview Worship" }],
  services: [], service_count: 2, team_count: 1, repertoire_count: 1,
  invalid_video_count: 0, invalid_video_songs: [], invalid_video_entries: [], conflicts: [],
};

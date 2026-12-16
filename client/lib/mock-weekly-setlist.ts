import type { WeeklySetlist } from "./weekly-setlist";

// Prototype data only. These entries are not actual approvals or performances.
export const MOCK_WEEKLY_SETLIST: WeeklySetlist = {
  serviceDate: "2026-12-13",
  praise: {
    leader: { id: "00000000-0000-4000-8000-000000000101", name: "Rara" },
    slots: [
      {
        songId: "00000000-0000-4000-8000-000000000201",
        title: "Lift Our Voices",
      },
      null,
    ],
  },
  worship: {
    leader: { id: "00000000-0000-4000-8000-000000000102", name: "Kiro" },
    slots: [
      {
        songId: "00000000-0000-4000-8000-000000000202",
        title: "Quiet in Your Presence",
        key: "G",
        youtubeUrl: "https://youtu.be/abc123def45",
      },
      {
        songId: "00000000-0000-4000-8000-000000000203",
        title: "Your Faithfulness",
        key: "D",
      },
    ],
  },
};

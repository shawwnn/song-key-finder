import type { SongLeaderOption } from "@/lib/song-leader";

export function useSongLeaderOptions(_setlistId: string) {
  const options: SongLeaderOption[] = [
    { member_id: "rara", display_name: "Rara", praise_suggested: true, worship_suggested: false },
    { member_id: "kiro", display_name: "Kiro", praise_suggested: false, worship_suggested: true },
  ];
  return { options, loading: false, error: "" };
}

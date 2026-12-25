export type SongSection = "praise" | "worship";
export type SongLeaderChoice = {
  source: "suggested" | "manual";
  memberId: string | null;
};
export type SongLeaderOption = {
  member_id: string;
  display_name: string;
  praise_suggested: boolean;
  worship_suggested: boolean;
};
export type SlotSongLeader = {
  memberId: string | null;
  name: string | null;
  source: "suggested" | "manual" | null;
};

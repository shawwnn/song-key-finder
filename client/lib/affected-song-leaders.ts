import type { SetlistSectionView } from "@shared/weekly-setlist-edit";

export function affectedSongLeaders(section: SetlistSectionView, nextId: string | null) {
  return section.slots.flatMap((song) =>
    song?.songLeader?.source === "suggested" && song.songLeader.memberId !== nextId
      ? [song]
      : [],
  );
}

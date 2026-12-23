interface ApprovedSetlistSong {
  itemId?: string;
  keyIsEstimated?: boolean;
  songId: string;
  title: string;
  key?: string;
  youtubeUrl?: string;
}

interface SetlistSection {
  leader: { id: string; name: string } | null;
  slots: readonly [ApprovedSetlistSong | null, ApprovedSetlistSong | null];
}

export interface WeeklySetlist {
  id?: string;
  teamId?: string;
  serviceDate: string;
  praise: SetlistSection;
  worship: SetlistSection;
}

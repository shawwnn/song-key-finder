import type { ServiceType } from "./service-type";

export type SetlistSection = "praise" | "worship";
export type SetlistField =
  | "song"
  | "singer"
  | "key"
  | "youtube_url"
  | "song_leader"
  | "order"
  | "service_date"
  | "setlist";

export interface SetlistSong {
  songId: string;
  slotId?: string;
  keyIsEstimated?: boolean;
  versionId?: string | null;
  songLeader?: { memberId: string | null; name: string | null; source: "suggested" | "manual" | null };
  title: string;
  key?: string;
  youtubeUrl?: string;
}
export interface SetlistSectionView {
  leader: { id: string; name: string } | null;
  slots: [SetlistSong | null, SetlistSong | null];
}
export interface SetlistView {
  id: string;
  teamId: string;
  serviceDate: string;
  serviceType?: ServiceType;
  customServiceLabel?: string | null;
  praise: SetlistSectionView;
  worship: SetlistSectionView;
}
export type SetlistSummary = SetlistView;
export interface SetlistOptions {
  members: { id: string; name: string }[];
  songs: { id: string; title: string }[];
}
export interface SetlistEdit {
  setlistId: string;
  field: SetlistField;
  section: SetlistSection | null;
  position: 1 | 2 | null;
  value: string | null;
  expected: string | null;
  confirmed: boolean;
}
export interface SetlistAuditEntry {
  id: string;
  setlistId: string;
  serviceDate: string;
  section: SetlistSection | null;
  position: number | null;
  field: SetlistField;
  previousValue: string | null;
  nextValue: string | null;
  actor: string;
  actorId: string;
  changedAt: string;
}
export type SetlistEditResult =
  | { status: "saved" | "unchanged" }
  | { status: "confirmation_required"; count: number; field: SetlistField }
  | { status: "conflict" };

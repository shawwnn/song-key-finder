import type { DuplicateConcern, DuplicatePreview } from "@/lib/song-bulletin";
import { bulletinRpc } from "@/lib/song-bulletin-rpc";

export const readDuplicateConcerns = (offset: number) =>
  bulletinRpc<DuplicateConcern[]>("admin_read_song_duplicates", {
    p_offset: offset,
  });

export const readDuplicateCount = () =>
  bulletinRpc<number>("admin_song_duplicate_count");

export const readDuplicatePreview = (id: string) =>
  bulletinRpc<DuplicatePreview>("admin_song_duplicate_preview", {
    p_concern: id,
  });

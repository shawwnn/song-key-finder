import type { SongAudit } from "@/lib/song-bulletin";
import { bulletinRpc } from "@/lib/song-bulletin-rpc";

export const readSongAudit = (offset: number) =>
  bulletinRpc<SongAudit[]>("admin_read_song_audit", { p_offset: offset });

export const readSongAuditEntry = (id: string) =>
  bulletinRpc<Record<string, unknown>>("admin_read_song_audit_entry", {
    p_audit: id,
  });

export const requestSongRecovery = (id: string, note: string) =>
  bulletinRpc<string>("admin_request_song_recovery", {
    p_audit: id,
    p_note: note || null,
  });

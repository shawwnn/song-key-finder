import { bulletinRpc, notifyBulletinChanged } from "@/lib/song-bulletin-rpc";

export async function dismissDuplicate(id: string) {
  await bulletinRpc("admin_dismiss_song_duplicate", { p_concern: id });
  notifyBulletinChanged();
}

export async function mergeDuplicate(id: string, keep: string, token: string) {
  await bulletinRpc("admin_merge_songs", {
    p_concern: id,
    p_keep: keep,
    p_token: token,
  });
  notifyBulletinChanged();
}

import { supabase } from "@/lib/supabase";

export type AdminSongLeaderSlot = {
  item_id: string;
  setlist_id: string;
  service_date: string;
  team: string;
  section: string;
  slot_position: number;
  title: string;
  leader_id: string | null;
  leader_name: string | null;
};

export async function readAdminSongLeaderSlots(
  offset: number,
): Promise<AdminSongLeaderSlot[]> {
  if (!supabase) throw new Error("Administration is unavailable.");
  const { data, error } = await supabase.rpc("admin_read_song_leader_slots", {
    p_offset: offset,
  });
  if (error) throw new Error("Historical assignments could not be loaded.");
  return (data ?? []) as AdminSongLeaderSlot[];
}

export async function correctAdminSongLeader(
  slot: AdminSongLeaderSlot,
  leader: string | null,
  note: string,
) {
  if (!supabase) throw new Error("Administration is unavailable.");
  const { error } = await supabase.rpc("admin_correct_song_leader", {
    p_setlist: slot.setlist_id,
    p_item: slot.item_id,
    p_leader: leader,
    p_note: note || null,
  });
  if (error) throw new Error("The correction could not be saved.");
}

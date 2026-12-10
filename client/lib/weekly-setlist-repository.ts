import type { WeeklySetlist } from "@/lib/weekly-setlist";
import { supabase } from "@/lib/supabase";

export function fromWeeklySetlistRow(row: any): WeeklySetlist {
  // prettier-ignore
  const section = (name: "praise" | "worship", leaderId: string | null) => ({
    leader: leaderId ? { id: leaderId, name: "Assigned leader" } : null,
    slots: [1, 2].map((position) => {
      const item = row.setlist_items?.find((entry: any) => entry.section === name && entry.position === position);
      return item?.song ? { songId: item.song.id, title: item.song.title,
        ...(item.service_key ? { key: item.service_key } : {}),
        ...(item.youtube_url ? { youtubeUrl: item.youtube_url } : {}) } : null;
    }) as unknown as WeeklySetlist["praise"]["slots"],
  });

  return {
    serviceDate: row.service_date,
    praise: section("praise", row.praise_leader_id),
    worship: section("worship", row.worship_leader_id),
  };
}

export async function readWeeklySetlist(): Promise<WeeklySetlist | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("setlists")
    .select(SETLIST_SELECT)
    .order("service_date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("Weekly setlist read failed.");
  return data ? fromWeeklySetlistRow(data) : null;
}

const SETLIST_SELECT =
  "service_date,praise_leader_id,worship_leader_id," +
  "setlist_items(position,section,service_key,youtube_url,song:songs(id,title))";

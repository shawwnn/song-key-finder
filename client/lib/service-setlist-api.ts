import { supabase } from "@/lib/supabase";
import { createServiceSetlist as create } from "@/lib/setlist-edit-api";
import type { ServiceType } from "@/lib/service-type";

export async function listServiceTeams(): Promise<
  { id: string; name: string }[]
> {
  if (!supabase) throw new Error("Service storage is unavailable.");
  const { data, error } = await supabase.rpc("admin_list_service_teams");
  if (error) throw new Error("Service teams could not be loaded.");
  return data ?? [];
}

export async function createServiceSetlist(input: {
  teamId: string;
  date: string;
  type: ServiceType;
  customLabel: string;
}): Promise<string> {
  const result = await create({
    ...input,
    customLabel: input.type === "others" ? input.customLabel.trim() : null,
  });
  return result.id;
}

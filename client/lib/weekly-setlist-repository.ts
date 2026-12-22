import type { WeeklySetlist } from "@/lib/weekly-setlist";
import type { SongLeaderChoice } from "@/lib/song-leader";
import { supabase } from "@/lib/supabase";

export function fromWeeklySetlistRow(row: any): WeeklySetlist {
  // prettier-ignore
  const section = (name: "praise" | "worship", leaderId: string | null, member: any) => ({
    leader: member?.id
      ? { id: member.id, name: member.display_name }
      : leaderId ? { id: leaderId, name: "Assigned leader" } : null,
    slots: [1, 2].map((position) => {
      const item = row.setlist_items?.find((entry: any) => entry.section === name && entry.position === position);
      return item?.song ? { songId: item.song.id, title: item.song.title,
        ...(item.id ? { slotId: item.id, songLeader: { memberId: item.song_leader_member_id ?? null,
          name: item.song_leader?.display_name ?? null, source: item.song_leader_source ?? null } } : {}),
        ...(item.service_key ? { key: item.service_key } : {}),
        ...(item.youtube_url ? { youtubeUrl: item.youtube_url } : {}) } : null;
    }) as unknown as WeeklySetlist["praise"]["slots"],
  });

  return {
    id: row.id,
    teamId: row.team_id,
    serviceDate: row.service_date,
    praise: section("praise", row.praise_leader_id, row.praise_leader_member),
    worship: section(
      "worship",
      row.worship_leader_id,
      row.worship_leader_member,
    ),
  };
}

export async function readWeeklySetlist(): Promise<WeeklySetlist | null> {
  if (!supabase) return null;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data, error } = await supabase
    .from("setlists")
    .select(SETLIST_SELECT)
    .is("deleted_at", null)
    .order("service_date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("Weekly setlist read failed.");
  return data ? fromWeeklySetlistRow(data) : null;
}

export async function readWeeklySetlistChanges(
  setlistId: string,
): Promise<
  { field: string; previousValue: string | null; nextValue: string | null }[]
> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("setlist_changes")
    .select("changed_field,previous_value,next_value")
    .eq("setlist_id", setlistId)
    .eq("change_kind", "correction")
    .order("changed_at", { ascending: false });
  if (error) throw new Error("Correction history could not be loaded.");
  return (data ?? []).map((row) => ({
    field: row.changed_field,
    previousValue: row.previous_value,
    nextValue: row.next_value,
  }));
}

export async function readPersonalSongRecency(memberId: string): Promise<
  {
    songId: string;
    title: string;
    lastPerformedOn: string;
    timesPerformed: number;
  }[]
> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc(
    "admin_read_personal_song_recency",
    {
      p_member_id: memberId,
    },
  );
  if (error) throw new Error("Song recency could not be loaded.");
  return (data ?? []).map(
    (row: {
      song_id: string;
      title: string;
      last_performed_on: string;
      times_performed: number;
    }) => ({
      songId: row.song_id,
      title: row.title,
      lastPerformedOn: row.last_performed_on,
      timesPerformed: row.times_performed,
    }),
  );
}

export async function readTeamRepertoire(
  teamId: string,
): Promise<{ songId: string; title: string }[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("team_repertoire")
    .select("song_id,songs(title)")
    .eq("team_id", teamId)
    .order("song_id");
  if (error) throw new Error("Team repertoire could not be loaded.");
  return (data ?? []).map(
    (row: { song_id: string; songs: { title: string }[] }) => ({
      songId: row.song_id,
      title: row.songs[0]?.title ?? "Untitled song",
    }),
  );
}

export async function readTeamSongRecency(teamId: string): Promise<
  {
    songId: string;
    title: string;
    lastPerformedOn: string | null;
    timesPerformed: number;
  }[]
> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("admin_read_team_song_recency", {
    p_team_id: teamId,
  });
  if (error) throw new Error("Team song recency could not be loaded.");
  return (data ?? []).map((row) => ({
    songId: row.song_id,
    title: row.title,
    lastPerformedOn: row.last_performed_on,
    timesPerformed: row.times_performed,
  }));
}

export async function setTeamRepertoireMembership(
  teamId: string,
  songId: string,
  include: boolean,
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.rpc("admin_set_team_repertoire", {
    p_team_id: teamId,
    p_song_id: songId,
    p_include: include,
  });
  if (error) throw new Error("Team repertoire could not be saved.");
}

export async function saveWeeklySetlistItem(
  setlistId: string,
  section: "praise" | "worship",
  position: 1 | 2,
  title: string,
  selection: {
    songId?: string;
    versionId?: string;
    key?: string;
    youtubeUrl?: string;
    artist?: string;
    createNew?: boolean;
    leader?: SongLeaderChoice;
  } = {},
): Promise<void> {
  if (!supabase) return;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in to save the setlist.");
  const { error } = await supabase.rpc(selection.leader ? "save_setlist_song_with_leader" : "save_setlist_song", {
    p_setlist: setlistId,
    p_section: section,
    p_position: position,
    p_song: selection.songId ?? null,
    p_title: title,
    p_key: selection.key ?? null,
    p_url: selection.youtubeUrl ?? null,
    p_artist: selection.artist ?? null,
    p_version: selection.versionId ?? null,
    p_create_new: selection.createNew ?? false,
    ...(selection.leader ? {
      p_source: selection.leader.source,
      p_leader: selection.leader.source === "manual" ? selection.leader.memberId : null,
    } : {}),
  });
  if (error) throw new Error("Setlist item could not be saved.");
}

export async function updateWeeklySetlistItem(
  setlistId: string,
  section: "praise" | "worship",
  position: 1 | 2,
  details: { key?: string | null; youtubeUrl?: string | null },
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.rpc("update_setlist_song_details", {
    p_setlist: setlistId,
    p_section: section,
    p_position: position,
    p_key: details.key ?? null,
    p_url: details.youtubeUrl ?? null,
    p_set_key: details.key !== undefined,
    p_set_url: details.youtubeUrl !== undefined,
  });
  if (error) throw new Error("Setlist details could not be saved.");
}

export async function applyWeeklySetlistCorrection(input: {
  setlistId: string;
  section: "praise" | "worship";
  position: 1 | 2;
  field: "key" | "youtube_url";
  previousValue?: string;
  nextValue: string;
  note?: string;
}): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.rpc("admin_apply_setlist_item_correction", {
    p_setlist_id: input.setlistId,
    p_section: input.section,
    p_position: input.position,
    p_field: input.field,
    p_previous_value: input.previousValue ?? null,
    p_next_value: input.nextValue,
    p_note: input.note ?? null,
  });
  if (error) throw new Error("Setlist correction could not be applied.");
}

export async function listWeeklySetlistCorrectionSongs(): Promise<
  { id: string; title: string }[]
> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("songs")
    .select("id,title")
    .order("title");
  if (error) throw new Error("Song choices could not be loaded.");
  return data ?? [];
}

export async function listWeeklySetlistCorrectionMembers(
  setlistId: string,
): Promise<{ id: string; name: string }[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc(
    "admin_list_setlist_correction_members",
    {
      p_setlist_id: setlistId,
    },
  );
  if (error) throw new Error("Singer choices could not be loaded.");
  return (data ?? []).map(
    (row: { member_id: string; display_name: string }) => ({
      id: row.member_id,
      name: row.display_name,
    }),
  );
}

export async function applyWeeklySetlistIdentityCorrection(input: {
  setlistId: string;
  section: "praise" | "worship";
  position: 1 | 2;
  field: "song" | "singer";
  previousValue?: string;
  nextValue: string;
  nextId: string;
  note?: string;
}): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.rpc(
    "admin_apply_setlist_identity_correction",
    {
      p_setlist_id: input.setlistId,
      p_section: input.section,
      p_position: input.position,
      p_field: input.field,
      p_previous_value: input.previousValue ?? null,
      p_next_value: input.nextValue,
      p_next_id: input.nextId,
      p_note: input.note ?? null,
    },
  );
  if (error) throw new Error("Identity correction could not be applied.");
}

export async function saveWeeklySetlistRosterMember(input: {
  teamId: string;
  memberId?: string;
  displayName: string;
  authUserId?: string;
  authEmail?: string;
}): Promise<void> {
  if (!supabase) return;
  const authEmail = input.authEmail?.trim();
  const { error } = await supabase.rpc(
    authEmail
      ? "admin_save_setlist_roster_member_by_email"
      : "admin_save_setlist_roster_member",
    authEmail
      ? {
          p_team_id: input.teamId,
          p_member_id: input.memberId ?? null,
          p_display_name: input.displayName,
          p_auth_email: authEmail,
        }
      : {
          p_team_id: input.teamId,
          p_member_id: input.memberId ?? null,
          p_display_name: input.displayName,
          p_auth_user_id: input.authUserId ?? null,
        },
  );
  if (error) throw new Error("Roster member could not be saved.");
}

export async function assignWeeklySetlistLeaders(
  setlistId: string,
  praiseMemberId?: string,
  worshipMemberId?: string,
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.rpc("admin_assign_setlist_leaders", {
    p_setlist_id: setlistId,
    p_praise_member_id: praiseMemberId ?? null,
    p_worship_member_id: worshipMemberId ?? null,
  });
  if (error) throw new Error("Setlist leaders could not be assigned.");
}

export async function recordWeeklySetlistChange(input: {
  setlistId: string;
  itemId?: string;
  kind: "planning" | "correction";
  field: "song" | "singer" | "key" | "youtube_url";
  previousValue?: string;
  nextValue?: string;
  note?: string;
}): Promise<void> {
  if (!supabase) return;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in to record the change.");
  if (input.kind === "correction") {
    const { data: admin, error: adminError } = await supabase.rpc(
      "current_user_is_saved_song_admin",
    );
    if (adminError || admin !== true)
      throw new Error("Only the setlist admin can record corrections.");
  }
  const { error } = await supabase.from("setlist_changes").insert({
    setlist_id: input.setlistId,
    setlist_item_id: input.itemId ?? null,
    change_kind: input.kind,
    changed_field: input.field,
    previous_value: input.previousValue ?? null,
    next_value: input.nextValue ?? null,
    changed_by: user.id,
    note: input.note ?? null,
  });
  if (error) throw new Error("Setlist change could not be recorded.");
}

const SETLIST_SELECT =
  "id,team_id,service_date,praise_leader_id,worship_leader_id," +
  "praise_leader_member:setlist_roster_members!setlists_praise_leader_member_id_fkey(id,display_name)," +
  "worship_leader_member:setlist_roster_members!setlists_worship_leader_member_id_fkey(id,display_name)," +
  "setlist_items(id,position,section,service_key,youtube_url,song_leader_member_id,song_leader_source," +
  "song_leader:setlist_roster_members!setlist_items_song_leader_member_id_fkey(display_name),song:songs(id,title))";

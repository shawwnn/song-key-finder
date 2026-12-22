import { SongLeaderLabel } from "@/components/song-selection/SongLeaderLabel";
import { SongLeaderEditor } from "@/components/song-selection/SongLeaderEditor";
import { isEditableSetlistDate } from "@/lib/setlist-edit-date";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/auth/AuthProvider";
import type { SongSelection } from "@/lib/song-selection";
import type { SavedDetails } from "@/lib/use-saved-song-details";
import { SongPicker } from "@/components/song-selection/SongPicker";
import { SongVideoThumbnail } from "@/components/song-selection/SongVideoThumbnail";
import { SavedSongDetailsEditor } from "@/components/song-selection/SavedSongDetailsEditor";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import SetlistProgress from "@/components/weekly-setlist/SetlistProgress";
import RepertoireForm from "@/components/weekly-setlist/RepertoireForm";
import { MOCK_WEEKLY_SETLIST } from "@/lib/mock-weekly-setlist";
import { normalizeYouTubeReference } from "@/lib/saved-song";
import { formatSetlistMessage } from "@/lib/setlist-message";
import { formatServiceDate } from "@/lib/service-date";
import { cn } from "@/lib/utils";
import {
  applyWeeklySetlistCorrection,
  applyWeeklySetlistIdentityCorrection,
  assignWeeklySetlistLeaders,
  listWeeklySetlistCorrectionMembers,
  listWeeklySetlistCorrectionSongs,
  readWeeklySetlist,
  readPersonalSongRecency,
  readTeamRepertoire,
  readWeeklySetlistChanges,
  saveWeeklySetlistRosterMember,
  saveWeeklySetlistItem,
  updateWeeklySetlistItem,
} from "@/lib/weekly-setlist-repository";

const sections = ["praise", "worship"] as const;
type CorrectionField = "song" | "singer" | "key" | "youtube_url";

export function CorrectionForm({
  setlistId,
  onApplied,
}: {
  setlistId: string;
  onApplied: () => void;
}) {
  const [status, setStatus] = useState("");
  const [field, setField] = useState<CorrectionField>("key");
  const [songs, setSongs] = useState<{ id: string; title: string }[]>([]);
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);
  const [changes, setChanges] = useState<
    Awaited<ReturnType<typeof readWeeklySetlistChanges>>
  >([]);
  useEffect(() => {
    void Promise.all([
      listWeeklySetlistCorrectionSongs(),
      listWeeklySetlistCorrectionMembers(setlistId),
      readWeeklySetlistChanges(setlistId),
    ]).then(([songChoices, memberChoices, history]) => {
      setSongs(songChoices);
      setMembers(memberChoices);
      setChanges(history);
    });
  }, [setlistId]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const replacement = event.currentTarget.elements.namedItem(
        "nextId",
      ) as HTMLSelectElement | null;
      const nextValue =
        replacement?.selectedOptions[0]?.textContent?.trim() ??
        String(data.get("next") ?? "").trim();
      const common = {
        setlistId,
        section: String(data.get("section")) as (typeof sections)[number],
        position: Number(data.get("position")) as 1 | 2,
        previousValue: String(data.get("previous") ?? "").trim() || undefined,
        nextValue,
        note: String(data.get("note") ?? "").trim() || undefined,
      };
      if (field === "song" || field === "singer")
        await applyWeeklySetlistIdentityCorrection({
          ...common,
          field,
          nextId: replacement?.value ?? "",
        });
      else await applyWeeklySetlistCorrection({ ...common, field });
      setStatus("Correction applied.");
      void readWeeklySetlistChanges(setlistId).then(setChanges).then(onApplied);
    } catch {
      setStatus("Could not apply correction.");
    }
  }
  // prettier-ignore
  return (<form className="mt-6 space-y-3 border-t pt-4" onSubmit={submit}>
    <h2 className="font-semibold">Admin correction</h2>
    <select name="section" aria-label="Correction section" defaultValue="praise">
      <option value="praise">Praise</option><option value="worship">Worship</option>
    </select>
    <select name="position" aria-label="Correction slot" defaultValue="1">
      <option value="1">Slot 1</option><option value="2">Slot 2</option>
    </select>
    <select name="field" aria-label="Field" value={field} onChange={e => setField(e.target.value as CorrectionField)}>
      <option value="song">Song</option><option value="singer">Singer</option>
      <option value="key">Key</option><option value="youtube_url">YouTube link</option>
    </select>
    <Input name="previous" aria-label="Previous value" placeholder="Previous value" />
    {field === "song" || field === "singer" ? (
      <select name="nextId" aria-label="Replacement identity" required>
        <option value="">Choose replacement</option>
        {field === "song"
          ? songs.map((song) => <option key={song.id} value={song.id}>{song.title}</option>)
          : members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
      </select>
    ) : <Input name="next" aria-label="New value" placeholder="New value" required />}
    <Input name="note" aria-label="Correction note" placeholder="Optional note" />
    <Button type="submit">Apply correction</Button>
    <p role="status" className="text-sm text-muted-foreground">{status}</p>
    {changes.length > 0 && <details className="text-sm"><summary>Original lineup history</summary>
      <ul className="mt-2 space-y-1">{changes.map((change, index) => <li key={`${change.field}-${index}`}>
        {change.field}: {change.previousValue ?? "empty"} → {change.nextValue ?? "empty"}
      </li>)}</ul>
    </details>}
  </form>);
}

export function RosterForm({
  teamId,
  setlistId,
}: {
  teamId: string;
  setlistId: string;
}) {
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);
  const [status, setStatus] = useState("");
  useEffect(() => void listWeeklySetlistCorrectionMembers(setlistId).then(setMembers), [setlistId]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const memberId = String(data.get("memberId") ?? "").trim() || undefined;
      await saveWeeklySetlistRosterMember({
        teamId,
        memberId,
        displayName: String(data.get("displayName") ?? "").trim(),
        authEmail: String(data.get("authEmail") ?? "").trim() || undefined,
      });
      setStatus("Roster saved.");
      void listWeeklySetlistCorrectionMembers(setlistId).then(setMembers);
    } catch {
      setStatus("Could not save roster.");
    }
  }
  // prettier-ignore
  return (<form className="mt-6 space-y-3 border-t pt-4" onSubmit={submit}>
    <h2 className="font-semibold">Manage roster</h2>
    <select name="memberId" aria-label="Existing roster member" defaultValue="">
      <option value="">New member</option>
      {members.map((member) => (
        <option key={member.id} value={member.id}>{member.name}</option>
      ))}
    </select>
    <Input name="displayName" aria-label="Roster name" placeholder="True name" required />
    <Input name="authEmail" aria-label="Approved account email" placeholder="Optional approved account email" />
    <Button type="submit">Save roster member</Button>
    <p role="status" className="text-sm text-muted-foreground">{status}</p>
  </form>);
}

export function LeaderAssignmentForm({
  setlistId,
  currentPraise,
  currentWorship,
  onAssigned,
}: {
  setlistId: string;
  currentPraise?: string;
  currentWorship?: string;
  onAssigned: () => void;
}) {
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);
  const [praise, setPraise] = useState(currentPraise ?? "");
  const [worship, setWorship] = useState(currentWorship ?? "");
  const [status, setStatus] = useState("");
  useEffect(
    () => void listWeeklySetlistCorrectionMembers(setlistId).then(setMembers),
    [setlistId],
  );
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await assignWeeklySetlistLeaders(setlistId, praise || undefined, worship || undefined);
      setStatus("Leaders assigned.");
      onAssigned();
    } catch {
      setStatus("Could not assign leaders.");
    }
  }
  return (<form className="mt-6 space-y-3 border-t pt-4" onSubmit={submit}>
    <h2 className="font-semibold">Assign song leaders</h2>
    <select aria-label="Praise leader" value={praise} onChange={(event) => setPraise(event.target.value)}>
      <option value="">Praise: Open slot</option>
      {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
    </select>
    <select aria-label="Worship leader" value={worship} onChange={(event) => setWorship(event.target.value)}>
      <option value="">Worship: Open slot</option>
      {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
    </select>
    <Button type="submit">Save assignments</Button>
    <p role="status" className="text-sm text-muted-foreground">{status}</p>
  </form>);
}

function RecencyBulletin({
  member,
  teamId,
}: {
  member: { id: string; name: string };
  teamId: string;
}) {
  const [songs, setSongs] = useState<
    Awaited<ReturnType<typeof readPersonalSongRecency>>
  >([]);
  const [repertoire, setRepertoire] = useState<
    Awaited<ReturnType<typeof readTeamRepertoire>>
  >([]);
  const [status, setStatus] = useState("");
  useEffect(() => {
    void Promise.all([
      readPersonalSongRecency(member.id),
      readTeamRepertoire(teamId),
    ])
      .then(([history, available]) => {
        setSongs(history);
        setRepertoire(available);
      })
      .catch(() => setStatus("Recency unavailable."));
  }, [member.id, teamId]);
  const oldestFirst = [...songs].sort((left, right) =>
    left.lastPerformedOn.localeCompare(right.lastPerformedOn),
  );
  const noHistory = repertoire.filter(
    (song) => !songs.some((item) => item.songId === song.songId),
  );
  // prettier-ignore
  return (<Card className="mt-4 p-4"><h2 className="font-semibold">Song recency · {member.name}</h2>
    {oldestFirst.length ? (
      <><p className="mt-2 text-sm text-muted-foreground">Longest gap first</p>
        <ol className="mt-2 space-y-1 text-sm">{oldestFirst.map((song) => <li key={song.songId}>
          {song.title} · last {song.lastPerformedOn.slice(0, 10)} · {song.timesPerformed} times
        </li>)}</ol>
      </>
    ) : <p className="mt-2 text-sm text-muted-foreground">
      {status || "No past performances recorded."}
    </p>}
    {noHistory.length > 0 && <p className="mt-3 text-sm text-muted-foreground">
      No history: {noHistory.map((song) => song.title).join(", ")}
    </p>}
  </Card>);
}

export default function WeeklySetlist() {
  const { isAdmin } = useAuth();
  const [sample, setSample] = useState(MOCK_WEEKLY_SETLIST);
  const refresh = () =>
    void readWeeklySetlist().then((value) => value && setSample(value));
  // prettier-ignore
  useEffect(refresh, []);
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [links, setLinks] = useState<Record<string, string>>({});
  const [copyStatus, setCopyStatus] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const leaders =
    sample.id && sample.teamId
      ? [sample.praise.leader, sample.worship.leader].filter(
          (member): member is NonNullable<typeof member> => Boolean(member),
        )
      : [];
  const songCount = sections.reduce(
    (count, section) =>
      count +
      sample[section].slots.filter(Boolean).length +
      Object.keys(titles).filter((slot) => slot.startsWith(`${section}-`)).length,
    0,
  );

  const [reversed, setReversed] = useState<
    Partial<Record<(typeof sections)[number], boolean>>
  >({});
  const positions = (section: (typeof sections)[number]) => {
    const order = sample[section].slots.map((_, index) => index);
    return reversed[section] ? order.reverse() : order;
  };
  const persistDetails = (
    section: (typeof sections)[number],
    position: number,
    details: { key?: string; youtubeUrl?: string },
    onSaved: () => void,
  ) => {
    if (!sample.id) {
      onSaved();
      return;
    }
    void updateWeeklySetlistItem(sample.id, section, (position + 1) as 1 | 2, details)
      .then(onSaved)
      .catch(() => setCopyStatus("Could not save setlist details."));
  };

  async function saveSelection(section: (typeof sections)[number], position: number, selection: SongSelection) {
    if (!sample.id) throw new Error("Setlist is unavailable.");
    const { title, songId, versionId, key, youtubeUrl, artist, createNew, leader } = selection;
    const details = versionId
      ? { songId, versionId, leader }
      : { songId, key, youtubeUrl, artist, createNew, leader };
    await saveWeeklySetlistItem(sample.id, section, (position + 1) as 1 | 2, title, details);
    const slot = `${section}-${position}`;
    setTitles((current) => ({ ...current, [slot]: title }));
    if (key) setKeys((current) => ({ ...current, [slot]: key }));
    if (youtubeUrl) setLinks((current) => ({ ...current, [slot]: youtubeUrl }));
    if (leader) refresh();
  }

  async function saveDetails(section: (typeof sections)[number], position: number, details: SavedDetails) {
    if (!sample.id) throw new Error("Setlist is unavailable.");
    await updateWeeklySetlistItem(sample.id, section, (position + 1) as 1 | 2, details);
    const slot = `${section}-${position}`;
    setKeys((current) => ({ ...current, [slot]: details.key ?? "" }));
    setLinks((current) => ({ ...current, [slot]: details.youtubeUrl ?? "" }));
  }

  async function copySetlist() {
    const songs = sections.flatMap((section) =>
      positions(section).map((position) => {
        const song = sample[section].slots[position];
        const title = titles[`${section}-${position}`];
        const key = keys[`${section}-${position}`];
        const youtubeUrl = links[`${section}-${position}`] ?? song?.youtubeUrl;
        return song
          ? { ...song, key: key ?? song.key, youtubeUrl }
          : title
            ? { title, key, youtubeUrl }
            : null;
      }),
    );
    setCopyStatus("");
    try {
      await navigator.clipboard.writeText(formatSetlistMessage(songs));
      setCopyStatus("Setlist copied.");
    } catch {
      setCopyStatus("Could not copy the setlist. Check clipboard permissions.");
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 pb-24 pt-8 sm:px-6 sm:pb-8">
      <p className="text-sm text-primary">
        {sample === MOCK_WEEKLY_SETLIST ? "Sample week" : "Saved week"} ·{" "}
        {formatServiceDate(sample.serviceDate)}
      </p>
      <h1 className="font-display text-3xl font-semibold">Weekly Setlist</h1>
      <SetlistProgress
        saved={Boolean(sample.id)}
        songCount={songCount}
        copied={copyStatus === "Setlist copied."}
      />
      <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
        {sections.map((section) => (
          <Card key={section} className="p-4 sm:p-5">
            <h2 className="text-lg font-semibold capitalize">{section}</h2>
            <p className="text-sm text-muted-foreground">
              {sample[section].leader?.name ?? "Open slot"}
            </p>
            <ol aria-label={`${section} songs`} className="mt-3 divide-y border-t">
              {positions(section).map((position) => {
                const song = sample[section].slots[position];
                const slot = `${section}-${position}`;
                const title = song?.title ?? titles[slot];
                const key = keys[slot] ?? song?.key;
                const youtubeUrl = links[slot] ?? song?.youtubeUrl;
                return (
                  <li key={slot} className="min-w-0 space-y-2 py-3 sm:py-4">
                    {title ? (
                      <h3 className="text-xl font-bold [overflow-wrap:anywhere] sm:text-2xl">
                        {title}
                      </h3>
                    ) : sample.id ? (
                      <SongPicker
                        setlistId={sample.id}
                        section={section}
                        onSave={(selection) => saveSelection(section, position, selection)}
                      />
                    ) : (
                      <form
                        className="space-y-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const data = new FormData(event.currentTarget);
                          const title = String(data.get("title") ?? "").trim();
                          if (title) setTitles((current) => ({ ...current, [slot]: title }));
                        }}
                      >
                        <label htmlFor={slot}>Awaiting song</label>
                        <Input
                          id={slot}
                          name="title"
                          required
                          maxLength={200}
                        />
                        <Button
                          className="w-full sm:w-auto"
                          type="submit"
                        >
                          Add approved song
                        </Button>
                      </form>
                    )}
                    {song?.slotId && sample.id && (
                      <>
                        <SongLeaderLabel name={song.songLeader?.name} />
                        {isEditableSetlistDate(sample.serviceDate) && (
                          <SongLeaderEditor setlistId={sample.id} itemId={song.slotId} section={section}
                            leader={song.songLeader} onSaved={refresh} />
                        )}
                      </>
                    )}
                    {title && (
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                        {sample.id && <SongVideoThumbnail url={youtubeUrl} title={title} />}
                        <small className="block text-muted-foreground">
                          {key || "Key pending"}
                        </small>
                      </div>
                    )}
                    {title && sample.id && (
                      <SavedSongDetailsEditor
                        title={title}
                        songKey={key}
                        url={youtubeUrl}
                        onSave={(details) => saveDetails(section, position, details)}
                      />
                    )}
                    {title && !sample.id && (!key || !youtubeUrl) && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-expanded={editing === slot}
                        onClick={() =>
                          setEditing(editing === slot ? null : slot)
                        }
                      >
                        {editing === slot ? "Done" : "Edit details"}
                      </Button>
                    )}
                    {title && !sample.id && !key && (
                      <form
                        hidden={editing !== slot}
                        className="space-y-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const data = new FormData(event.currentTarget);
                          const value = String(data.get("key") ?? "").trim();
                          if (value) {
                            persistDetails(section, position, { key: value }, () =>
                              setKeys((current) => ({ ...current, [slot]: value })),
                            );
                          }
                        }}
                      >
                        <Input
                          aria-label={`Key for ${title}`}
                          name="key"
                          required
                          maxLength={12}
                        />
                        <Button className="w-full sm:w-auto" type="submit">
                          Set key
                        </Button>
                      </form>
                    )}
                    {title && !sample.id &&
                      (youtubeUrl ? (
                        <small className="block text-muted-foreground">
                          YouTube link added
                        </small>
                      ) : (
                        <form
                          hidden={editing !== slot}
                          className="space-y-2"
                          onSubmit={(event) => {
                            event.preventDefault();
                            const input = event.currentTarget
                              .elements[0] as HTMLInputElement;
                            try {
                              const url = normalizeYouTubeReference(
                                input.value,
                              );
                              if (url) {
                                persistDetails(section, position, { youtubeUrl: url }, () =>
                                  setLinks((current) => ({ ...current, [slot]: url })),
                                );
                              }
                            } catch {
                              input.setCustomValidity(
                                "Enter a valid YouTube video link.",
                              );
                              input.reportValidity();
                            }
                          }}
                        >
                          <Input
                            name="reference"
                            aria-label={`YouTube link for ${title}`}
                            onInput={({ currentTarget }) =>
                              currentTarget.setCustomValidity("")
                            }
                          />
                          <Button className="w-full sm:w-auto" type="submit">
                            Add link
                          </Button>
                        </form>
                      ))}
                  </li>
                );
              })}
            </ol>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={sample[section].slots.some(
                (song, index) => !song && !titles[`${section}-${index}`],
              )}
              onClick={() =>
                setReversed({ ...reversed, [section]: !reversed[section] })
              }
            >
              Swap {section} songs
            </Button>
          </Card>
        ))}
      </div>
      <div
        className={cn(
          "fixed inset-x-3 bottom-3 z-20 rounded-xl border border-border",
          "bg-background/95 p-2 shadow-lg backdrop-blur",
          "sm:static sm:mt-4 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none",
          "sm:backdrop-blur-none",
        )}
      >
        <Button className="w-full sm:w-auto" type="button" onClick={copySetlist}>
          Copy setlist
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {copyStatus}
      </p>
    </section>
  );
}

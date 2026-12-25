import {
  createContext,
  useContext,
  useId,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { ReviewTitleChoice } from "@/analysis/apply-setlist-review";
import { useQueue } from "@/analysis/QueueProvider";
import { SetlistQueueStatus } from "./SetlistQueueStatus";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { serviceTypeLabel } from "@/lib/service-type";
import { formatServiceDate } from "@/lib/service-date";
import { formatSetlistMessage, hasSetlistContent } from "@/lib/setlist-message";
import { getSetlist, saveSetlistEdit } from "@/lib/setlist-edit-api";
import { normalizeYouTubeReference } from "@/lib/saved-song";
import { SharedSongSlot } from "@/components/song-selection/SharedSongSlot";
import { SharedSongLeaderEditor } from "@/components/song-selection/SharedSongLeaderEditor";
import { SectionLeaderConfirmation } from "./SectionLeaderConfirmation";
import { useSectionLeaderConfirmation } from "@/lib/use-section-leader-confirmation";
import type {
  SetlistEdit,
  SetlistField,
  SetlistSection,
  SetlistView,
} from "@shared/weekly-setlist-edit";

const sections = ["praise", "worship"] as const;
const labels: Record<SetlistField, string> = {
  song: "Song",
  singer: "Leader",
  key: "Key",
  youtube_url: "YouTube link",
  song_leader: "Song Leader",
  order: "Song order",
  service_date: "Service date",
  setlist: "Whole setlist",
};

type EditRequest = Omit<SetlistEdit, "setlistId" | "confirmed">;
type Save = (edit: EditRequest) => Promise<boolean>;

const EditorContext = createContext<{
  active: string | null;
  setActive: (id: string | null) => void;
} | null>(null);

function FieldEditor({
  label,
  value,
  display,
  onSave,
  type = "text",
  maxLength,
  choices,
  disabled,
  compact = false,
  openRequest = 0,
  menuOnly = false,
}: {
  label: string;
  value: string | null;
  display?: string;
  onSave: (value: string | null) => Promise<boolean>;
  type?: string;
  maxLength?: number;
  choices?: { id: string; name: string }[];
  disabled?: boolean;
  compact?: boolean;
  openRequest?: number;
  menuOnly?: boolean;
}) {
  const context = useContext(EditorContext)!;
  const id = useId();
  const open = context.active === id;
  const [visited, setVisited] = useState(false);
  const lastRequest = useRef(openRequest);
  useEffect(() => {
    if (openRequest !== lastRequest.current && openRequest) {
      setVisited(true);
      context.setActive(id);
    }
    lastRequest.current = openRequest;
  }, [openRequest, id, context.setActive]);
  const [draft, setDraft] = useState(value ?? "");
  const input = useRef<HTMLInputElement | HTMLSelectElement | null>(null);
  useEffect(() => {
    setDraft(value ?? "");
  }, [value]);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  async function submit(event: FormEvent) {
    event.preventDefault();
    let next = draft.trim() || null;
    if (type === "url" && next) {
      try {
        next = normalizeYouTubeReference(next);
      } catch {
        (
          event.currentTarget.querySelector("input") as HTMLInputElement
        ).setCustomValidity("Enter a valid YouTube video link.");
        return;
      }
    }
    if (await onSave(next)) {
      setDraft(next ?? "");
      context.setActive(null);
    }
  }
  return (
    <div className="space-y-3">
      {!open && !menuOnly && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="min-w-0 break-words text-sm">
            <span className="text-muted-foreground">{label} · </span>
            {display ?? value ?? "Not set"}
            {draft !== (value ?? "") && (
              <span className="ml-2 text-xs text-primary">Draft</span>
            )}
          </span>
          <Button
            type="button"
            variant={compact ? "ghost" : "outline"}
            className={compact ? "min-h-11 px-3" : "min-h-11 px-4"}
            aria-label={compact ? `Edit ${label}` : undefined}
            aria-expanded={false}
            onClick={() => {
              setVisited(true);
              context.setActive(id);
            }}
            disabled={disabled}
          >
            {compact ? "Edit" : `Edit ${label}`}
          </Button>
        </div>
      )}
      {visited && (
        <form
          hidden={!open}
          onSubmit={submit}
          className="space-y-3 rounded-xl border border-border bg-background/40 p-4 sm:p-5"
          data-setlist-draft={label}
          data-original={value ?? ""}
        >
          <label htmlFor={id} className="block text-sm font-medium">
            {label}
          </label>
          {choices ? (
            <select
              id={id}
              ref={(node) => {
                input.current = node;
              }}
              name="draft"
              className="h-12 w-full rounded-lg border border-input bg-background px-4 text-base focus-visible:outline-2 focus-visible:outline-ring"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            >
              <option value="">Not set</option>
              {value && !choices.some((choice) => choice.id === value) && (
                <option value={value}>{display ?? "Current leader"}</option>
              )}
              {choices.map((choice) => (
                <option key={choice.id} value={choice.id}>
                  {choice.name}
                </option>
              ))}
            </select>
          ) : (
            <Input
              id={id}
              ref={(node) => {
                input.current = node;
              }}
              name="draft"
              type={type}
              value={draft}
              maxLength={maxLength}
              onChange={(event) => {
                event.target.setCustomValidity("");
                setDraft(event.target.value);
              }}
            />
          )}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button type="submit" className="min-h-11 px-5" disabled={disabled}>
              Save {label}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 px-4"
              onClick={() => {
                setDraft(value ?? "");
                context.setActive(null);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

function SectionCard({
  section,
  view,
  members,
  save,
  busy,
  onSaved,
}: {
  section: SetlistSection;
  view: SetlistView;
  members: { id: string; name: string }[];
  save: Save;
  busy: boolean;
  onSaved: () => void;
}) {
  const data = view[section];
  const queue = useQueue();
  const editor = useContext(EditorContext);
  const [editingSlots, setEditingSlots] = useState<Record<number, boolean>>({});
  const [suggestion, setSuggestion] = useState<{
    setlistId: string; position: number; choice: ReviewTitleChoice;
  } | null>(null);
  const [requested, setRequested] = useState<Record<number, string | null>>({});
  const [editRequests, setEditRequests] = useState<Record<string, number>>({});
  const [linkLocks, setLinkLocks] = useState<Record<number, boolean>>({});
  function requestEdit(position: number, field: string) {
    const id = `${position}:${field}`;
    setEditRequests((old) => ({ ...old, [id]: (old[id] ?? 0) + 1 }));
  }
  function editRequest(position: number, field: string) {
    return editRequests[`${position}:${field}`] ?? 0;
  }
  const leaderChange = useSectionLeaderConfirmation(data, (value) => save({
    field: "singer", section, position: null, value, expected: data.leader?.id ?? null,
  }));
  return (
    <Card className="space-y-4 p-4 sm:p-5" data-setlist-section={section}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-lg font-semibold uppercase tracking-wide">{section}</h2>
        <FieldEditor
          label="Section Leader"
          compact
          value={data.leader?.id ?? null}
          display={data.leader?.name}
          choices={members}
          disabled={busy}
          onSave={leaderChange.request}
        />
      </div>
      <SectionLeaderConfirmation
        section={section}
        songs={leaderChange.pending?.songs ?? []}
        nextName={members.find((member) => member.id === leaderChange.pending?.id)?.name ?? null}
        busy={leaderChange.busy}
        onCancel={leaderChange.cancel}
        onConfirm={() => void leaderChange.confirm()}
      />
      {data.slots.map((song, index) => {
        if (!song && data.slots.slice(0, index).some((slot) => !slot)) return null;
        const position = (index + 1) as 1 | 2;
        const renderLink = (locked: boolean, openRequest = 0) => (
          <FieldEditor label="YouTube link" menuOnly openRequest={openRequest + editRequest(position, "link")} value={song?.youtubeUrl ?? null}
            type="url" maxLength={2048} disabled={busy || locked}
            onSave={async (value) => {
              const saved = await save({ field: "youtube_url", section, position, value,
                expected: song?.youtubeUrl ?? null });
              if (saved && queue?.enabled) setRequested((old) => ({ ...old, [position]: value }));
              return saved;
            }} />
        );
        return (
          <div
            className="space-y-2 border-t pt-2"
            key={position}
            data-setlist-slot={position}
          >
            <SharedSongSlot setlistId={view.id} section={section} position={position} song={song}
              editable={!busy} onSaved={onSaved}
              onKey={() => requestEdit(position, "key")}
              onLink={linkLocks[position] ? undefined : () => requestEdit(position, "link")}
              onLeader={() => requestEdit(position, "leader")}
              onEditingChange={(editing) => setEditingSlots((old) => ({ ...old, [position]: editing }))}
              suggestion={suggestion?.setlistId === view.id && suggestion.position === position
                ? suggestion.choice : undefined}
              onSuggestionClose={() => setSuggestion(null)}
              onLinkSaved={(url) => setRequested((old) => ({ ...old, [position]: url }))} />
            {song && (
              <SetlistQueueStatus item={queue?.enabled ? song.slotId : undefined} url={song.youtubeUrl}
                hasKey={Boolean(song.key)} estimated={song.keyIsEstimated}
                disabled={busy || Boolean(
                  editor?.active || editingSlots[position] || suggestion?.position === position,
                )}
                onTitle={(choice) => setSuggestion({ setlistId: view.id, position, choice })}
                automatic={Boolean(queue?.enabled && song.youtubeUrl && requested[position] === song.youtubeUrl)}
                onLinkLockChange={(locked) => setLinkLocks((old) =>
                  old[position] === locked ? old : { ...old, [position]: locked })}
                onComplete={onSaved} renderDetails={(locked, openRequest, analyze) => (
              <>
                {!busy && song.slotId && (
                  <SharedSongLeaderEditor setlistId={view.id} section={section} song={song}
                    onSaved={onSaved} menuOnly openRequest={editRequest(position, "leader")} />
                )}
                <FieldEditor label="Key" menuOnly openRequest={editRequest(position, "key")}
                  value={song.key ?? null} maxLength={12} disabled={busy}
                  onSave={(value) => save({
                    field: "key", section, position, value, expected: song.key ?? null,
                  })} />
                {renderLink(locked, openRequest)}
                {analyze}
              </>
                )} />
            )}
          </div>
        );
      })}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy || !data.slots.some(Boolean)}
        onClick={() =>
          void save({
            field: "order",
            section,
            position: null,
            value: null,
            expected: JSON.stringify(
              data.slots.map((song) => song ? { id: song.slotId, versionId: song.versionId ?? null } : null),
            ),
          })
        }
      >
        Swap {section} songs
      </Button>
    </Card>
  );
}

export default function SetlistEditor({
  onCurrentId,
  serviceId,
}: { onCurrentId?: (id: string) => void; serviceId?: string } = {}) {
  const { id: routeId } = useParams();
  const id = serviceId ?? routeId;
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<SetlistView | null>(null);
  const [weekContext, setWeekContext] = useState({
    activeServiceDate: "",
    rolloverInMs: 0,
  });
  const [recoveredDraft, setRecoveredDraft] = useState("");
  const root = useRef<HTMLElement>(null);
  const previousView = useRef<SetlistView | null>(null);
  const requestSequence = useRef(0);
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);
  const [status, setStatus] = useState("");
  const [manualCopy, setManualCopy] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [warning, setWarning] = useState<{
    edit: EditRequest;
    count: number;
    field: SetlistField;
  } | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [activeEditor, setActiveEditor] = useState<string | null>(null);
  const load = useCallback(async () => {
    const request = ++requestSequence.current;
    try {
      const data = await getSetlist(id);
      if (request !== requestSequence.current) return false;
      if (
        !id &&
        previousView.current &&
        previousView.current.id !== data.setlist.id
      ) {
        const drafts = Array.from(
          root.current?.querySelectorAll<HTMLElement>(
            "[data-setlist-draft]",
          ) ?? [],
        ).flatMap((form) => {
          const input = form.querySelector<HTMLInputElement | HTMLSelectElement>(
            '[name="draft"]',
          );
          if (!input || input.value === form.dataset.original) return [];
          const section = form.closest<HTMLElement>("[data-setlist-section]")
            ?.dataset.setlistSection;
          const slot = form.closest<HTMLElement>("[data-setlist-slot]")?.dataset
            .setlistSlot;
          const value =
            input instanceof HTMLSelectElement
              ? input.selectedOptions[0]?.text
              : input.value;
          return [
            `${[section, slot && `slot ${slot}`, form.dataset.setlistDraft].filter(Boolean).join(" · ")}: ${value || "(blank)"}`,
          ];
        });
        if (drafts.length)
          setRecoveredDraft(
            `${previousView.current.serviceDate}\n${drafts.join("\n")}`,
          );
      }
      setManualCopy("");
      previousView.current = data.setlist;
      setView(data.setlist);
      onCurrentId?.(data.setlist.id);
      setMembers(data.members);
      setWeekContext({
        activeServiceDate: data.activeServiceDate,
        rolloverInMs: data.rolloverInMs,
      });
      return true;
    } catch (error) {
      if (request !== requestSequence.current) return false;
      if (!previousView.current || id) setView(null);
      setWeekContext((context) => ({ ...context, rolloverInMs: 30_000 }));
      setStatus(
        error instanceof Error ? error.message : "Could not load setlist.",
      );
      return false;
    } finally {
      if (request === requestSequence.current) setLoading(false);
    }
  }, [id, onCurrentId]);
  useEffect(() => {
    setLoading(true);
    setStatus("");
    previousView.current = null;
    void load();
    return () => {
      requestSequence.current++;
    };
  }, [load]);

  useEffect(() => {
    if (!weekContext.rolloverInMs) return;
    const timer = window.setTimeout(
      () => void load(),
      Math.max(1000, weekContext.rolloverInMs + 250),
    );
    const refresh = () => {
      if (document.visibilityState === "visible") void load();
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load, weekContext]);

  async function save(edit: EditRequest, confirmed = false): Promise<boolean> {
    if (!view || busy) return false;
    setBusy(true);
    setStatus("");
    try {
      const result = await saveSetlistEdit({
        ...edit,
        setlistId: view.id,
        confirmed,
      });
      if (result.status === "confirmation_required") {
        setWarning({ edit, count: result.count, field: result.field });
        return false;
      }
      if (result.status === "conflict") {
        setStatus(
          "This setlist changed. Review the latest values before saving again.",
        );
        await load();
        return false;
      }
      if (edit.field === "setlist") {
        navigate("/weekly-setlist/history");
        return true;
      }
      const refreshed = await load();
      if (refreshed) {
        setStatus(
          result.status === "saved" ? "Change saved." : "No change made.",
        );
      }
      return true;
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Could not save change.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!view || busy || !hasSetlistContent(view)) return;
    const text = formatSetlistMessage({
      ...view,
      serviceLabel: serviceTypeLabel(view.serviceType, view.customServiceLabel),
    });
    setManualCopy("");
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Setlist copied.");
    } catch {
      setManualCopy(text);
      setStatus("Clipboard unavailable. Select and copy the text below.");
    }
  }

  const additional = Boolean(
    view?.serviceType && view.serviceType !== "sunday_celebration",
  );
  const inActiveWeek = Boolean(
    view &&
    weekContext.activeServiceDate &&
    Date.parse(view.serviceDate) >=
      Date.parse(weekContext.activeServiceDate) - 6 * 86400000 &&
    view.serviceDate <= weekContext.activeServiceDate,
  );
  const editable = Boolean(
    view &&
    (additional
      ? isAdmin || inActiveWeek
      : view.serviceDate === weekContext.activeServiceDate ||
        (isAdmin && view.serviceDate < weekContext.activeServiceDate)),
  );

  return (
    <EditorContext.Provider
      value={{ active: activeEditor, setActive: setActiveEditor }}
    >
      <section
        ref={root}
        className="mx-auto w-full max-w-5xl space-y-5 px-4 py-8 sm:px-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-muted-foreground">
            Weekly Setlist
          </p>
          <Button asChild variant="outline">
            <Link to="/weekly-setlist/history">View history</Link>
          </Button>
        </div>
        {manualCopy && (
          <label className="block space-y-2">
            <span>Setlist text for manual copying</span>
            <textarea
              className="min-h-48 w-full rounded-md border border-input bg-background p-3"
              readOnly
              value={manualCopy}
              onFocus={(event) => event.currentTarget.select()}
            />
          </label>
        )}
        {recoveredDraft && (
          <div role="alert" className="space-y-2 rounded-lg border p-4">
            <p>The week changed. Copy these unsaved edits for review.</p>
            <pre className="whitespace-pre-wrap text-sm">{recoveredDraft}</pre>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() =>
                  void navigator.clipboard
                    .writeText(recoveredDraft)
                    .catch(() =>
                      setStatus("Copy failed. Select the text above."),
                    )
                }
              >
                Copy draft
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setRecoveredDraft("")}
              >
                Dismiss
              </Button>
            </div>
          </div>
        )}
        {loading ? (
          <p role="status">Loading setlist…</p>
        ) : (
          view && (
            <>
              {view.serviceType ? (
                <div className="space-y-2">
                  <h1 className="break-words font-display text-5xl font-semibold leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                    {serviceTypeLabel(
                      view.serviceType,
                      view.customServiceLabel,
                    )}
                  </h1>
                  <p className="text-sm text-primary">
                    {formatServiceDate(view.serviceDate)}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-primary">
                  Service date · {formatServiceDate(view.serviceDate)}
                </p>
              )}
              {!id && (
                <p className="text-sm text-muted-foreground">
                  This is the service Sunday. The active setlist switches at 11
                  p.m. Philippine time each Sunday.
                </p>
              )}
              {view.serviceDate !== weekContext.activeServiceDate && (
                <p className="text-sm text-muted-foreground">
                  {view.serviceDate < weekContext.activeServiceDate
                    ? "Past week"
                    : "Future week"}
                  {!editable && " · View only"}
                </p>
              )}
              {isAdmin &&
                (additional ||
                  view.serviceDate <= weekContext.activeServiceDate) && (
                  <FieldEditor
                    key={view.id}
                    label="Service date"
                    value={view.serviceDate}
                    display={formatServiceDate(view.serviceDate)}
                    type="date"
                    disabled={busy}
                    onSave={(value) =>
                      value
                        ? save({
                            field: "service_date",
                            section: null,
                            position: null,
                            value,
                            expected: view.serviceDate,
                          })
                        : Promise.resolve(false)
                    }
                  />
                )}
              <div className="space-y-4">
                {sections.map((section) => (
                  <SectionCard
                    key={`${view.id}-${section}`}
                    section={section}
                    view={view}
                    members={members}
                    save={save}
                    busy={busy || !editable}
                    onSaved={() => void load()}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  disabled={busy || !hasSetlistContent(view)}
                  onClick={() => void copy()}
                >
                  Copy setlist
                </Button>
                {!hasSetlistContent(view) && (
                  <p className="self-center text-sm text-muted-foreground">
                    Assign a leader or add a song to copy.
                  </p>
                )}
                {isAdmin &&
                  (additional ||
                    view.serviceDate < weekContext.activeServiceDate) && (
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={busy}
                      onClick={() => setDeleteOpen(true)}
                    >
                      Delete whole setlist
                    </Button>
                  )}
              </div>
            </>
          )
        )}
        {!loading && !view && (
          <Button
            variant="outline"
            onClick={() => {
              setLoading(true);
              setStatus("");
              void load();
            }}
          >
            Retry loading
          </Button>
        )}
        <p role="status" className="text-sm text-muted-foreground">
          {status}
        </p>
        <AlertDialog
          open={Boolean(warning)}
          onOpenChange={(open) => {
            if (!open) setWarning(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>This field was already edited</AlertDialogTitle>
              <AlertDialogDescription>
                {warning &&
                  `${labels[warning.field]} has been changed ${warning.count} times this week. Do you want to proceed?`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (warning) void save(warning.edit, true);
                  setWarning(null);
                }}
              >
                Proceed
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this setlist?</AlertDialogTitle>
              <AlertDialogDescription>
                The week will be removed from the setlist list. Its audit
                history will be retained.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  void save({
                    field: "setlist",
                    section: null,
                    position: null,
                    value: null,
                    expected: null,
                  });
                }}
              >
                Delete setlist
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </EditorContext.Provider>
  );
}

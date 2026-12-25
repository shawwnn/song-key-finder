import { useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { ServicePicker } from "@/components/weekly-setlist/ServicePicker";
import { AdminWeeklyTools } from "@/components/weekly-setlist/AdminWeeklyTools";
import SetlistEditor from "@/components/weekly-setlist/SetlistEditor";
import { AuthControl } from "@/components/auth/AuthControl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import SetlistProgress from "@/components/weekly-setlist/SetlistProgress";
import { MOCK_WEEKLY_SETLIST } from "@/lib/mock-weekly-setlist";
import { normalizeYouTubeReference } from "@/lib/saved-song";
import { formatServiceDate } from "@/lib/service-date";
import { formatSetlistMessage, hasSetlistContent } from "@/lib/setlist-message";
import { cn } from "@/lib/utils";

const sections = ["praise", "worship"] as const;

function WeeklySetlistPreview() {
  const sample = MOCK_WEEKLY_SETLIST;
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [links, setLinks] = useState<Record<string, string>>({});
  const [copyStatus, setCopyStatus] = useState("");
  const [manualCopy, setManualCopy] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const songCount = sections.reduce(
    (count, section) =>
      count +
      sample[section].slots.filter(Boolean).length +
      Object.keys(titles).filter((slot) => slot.startsWith(`${section}-`))
        .length,
    0,
  );

  const [reversed, setReversed] = useState<
    Partial<Record<(typeof sections)[number], boolean>>
  >({});
  const positions = (section: (typeof sections)[number]) => {
    const order = sample[section].slots.map((_, index) => index);
    return reversed[section] ? order.reverse() : order;
  };
  const messageSection = (section: (typeof sections)[number]) => ({
    leader: sample[section].leader,
    slots: positions(section).map((position) => {
      const slot = `${section}-${position}`;
      const song = sample[section].slots[position];
      const title = song?.title ?? titles[slot];
      return title ? {
        title,
        key: song?.key ?? keys[slot],
        youtubeUrl: song?.youtubeUrl ?? links[slot],
      } : null;
    }),
  });
  const message = {
    serviceDate: sample.serviceDate,
    serviceLabel: "Sunday celebration",
    sample: true,
    praise: messageSection("praise"),
    worship: messageSection("worship"),
  };
  async function copySetlist() {
    if (!hasSetlistContent(message)) return;
    const text = formatSetlistMessage(message);
    setCopyStatus("");
    setManualCopy("");
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Setlist copied.");
    } catch {
      setManualCopy(text);
      setCopyStatus("Clipboard unavailable. Select and copy the text below.");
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
            <ol
              aria-label={`${section} songs`}
              className="mt-3 divide-y border-t"
            >
              {positions(section).map((position) => {
                const song = sample[section].slots[position];
                const slot = `${section}-${position}`;
                const title = song?.title ?? titles[slot];
                const key = song?.key ?? keys[slot];
                return (
                  <li key={slot} className="min-w-0 space-y-2 py-3 sm:py-4">
                    {title ? (
                      <h3 className="font-medium [overflow-wrap:anywhere]">
                        {title}
                      </h3>
                    ) : (
                      <form
                        className="space-y-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const data = new FormData(event.currentTarget);
                          const title = String(data.get("title") ?? "").trim();
                          if (title) {
                            setTitles({ ...titles, [slot]: title });
                          }
                        }}
                      >
                        <label htmlFor={slot}>Awaiting song</label>
                        <Input
                          id={slot}
                          name="title"
                          required
                          maxLength={200}
                        />
                        <Button className="w-full sm:w-auto" type="submit">
                          Add approved song
                        </Button>
                      </form>
                    )}
                    {title && (
                      <small className="block text-muted-foreground">
                        {key ?? "Key pending"}
                      </small>
                    )}
                    {title && (!key || !(song?.youtubeUrl || links[slot])) && (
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
                    {title && !key && (
                      <form
                        hidden={editing !== slot}
                        className="space-y-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const data = new FormData(event.currentTarget);
                          const value = String(data.get("key") ?? "").trim();
                          if (value) {
                            setKeys({ ...keys, [slot]: value });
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
                    {title &&
                      (song?.youtubeUrl || links[slot] ? (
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
                                setLinks({ ...links, [slot]: url });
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
        <Button
          className="w-full sm:w-auto"
          type="button"
          onClick={copySetlist}
          disabled={!hasSetlistContent(message)}
        >
          Copy setlist
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {copyStatus}
      </p>
      {manualCopy && (
        <label className="mt-3 block space-y-2">
          <span>Setlist text for manual copying</span>
          <textarea
            className="min-h-48 w-full rounded-md border border-input bg-background p-3"
            readOnly
            value={manualCopy}
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
      )}
    </section>
  );
}

export default function WeeklySetlist({ serviceId }: { serviceId?: string }) {
  const { status, isAdmin } = useAuth();
  const id = serviceId;
  const [currentId, setCurrentId] = useState<string>();
  if (status === "signedIn")
    return (
      <>
        <ServicePicker currentId={id ?? currentId} />
        <SetlistEditor serviceId={serviceId} onCurrentId={setCurrentId} />
        {isAdmin && <AdminWeeklyTools serviceId={id ?? currentId} />}
      </>
    );
  if (status === "loading")
    return (
      <p role="status" className="p-4">
        Checking sign-in…
      </p>
    );
  if (status === "accessDenied")
    return (
      <section className="p-4">
        <p>Approved account required.</p>
        <AuthControl />
      </section>
    );
  return <WeeklySetlistPreview />;
}

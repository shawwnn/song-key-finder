import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MOCK_WEEKLY_SETLIST } from "@/lib/mock-weekly-setlist";
import { normalizeYouTubeReference } from "@/lib/saved-song";
import { formatSetlistMessage } from "@/lib/setlist-message";
import {
  readWeeklySetlist,
  saveWeeklySetlistItem,
  updateWeeklySetlistItem,
} from "@/lib/weekly-setlist-repository";

const sections = ["praise", "worship"] as const;

export default function WeeklySetlist() {
  const [sample, setSample] = useState(MOCK_WEEKLY_SETLIST);
  // prettier-ignore
  useEffect(() => void readWeeklySetlist().then((value) => value && setSample(value)), []);
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [links, setLinks] = useState<Record<string, string>>({});
  const [copyStatus, setCopyStatus] = useState("");
  const [editing, setEditing] = useState<string | null>(null);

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
  ) => {
    if (sample.id)
      void updateWeeklySetlistItem(
        sample.id,
        section,
        (position + 1) as 1 | 2,
        details,
      ).catch(() => setCopyStatus("Could not save setlist details."));
  };

  async function copySetlist() {
    const songs = sections.flatMap((section) =>
      positions(section).map((position) => {
        const song = sample[section].slots[position];
        const title = titles[`${section}-${position}`];
        const key = keys[`${section}-${position}`];
        const youtubeUrl = song?.youtubeUrl ?? links[`${section}-${position}`];
        return song
          ? { ...song, key: song.key ?? key, youtubeUrl }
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
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <p className="text-sm text-primary">
        {sample === MOCK_WEEKLY_SETLIST ? "Sample week" : "Saved week"} ·{" "}
        {sample.serviceDate}
      </p>
      <h1 className="font-display text-3xl font-semibold">Weekly Setlist</h1>
      <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
        {sections.map((section) => (
          <Card key={section} className="p-4">
            <h2 className="text-lg font-semibold capitalize">{section}</h2>
            <p className="text-sm text-muted-foreground">
              {sample[section].leader?.name ?? "Open slot"}
            </p>
            <ol className="mt-3 divide-y border-t">
              {positions(section).map((position) => {
                const song = sample[section].slots[position];
                const slot = `${section}-${position}`;
                const title = song?.title ?? titles[slot];
                const key = song?.key ?? keys[slot];
                return (
                  <li key={slot} className="min-w-0 space-y-2 py-3">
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
                            if (sample.id)
                              void saveWeeklySetlistItem(
                                sample.id,
                                section,
                                (position + 1) as 1 | 2,
                                title,
                              ).catch(() =>
                                setCopyStatus(
                                  "Could not save the approved song.",
                                ),
                              );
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
                        <Button type="submit">Add approved song</Button>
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
                            persistDetails(section, position, { key: value });
                          }
                        }}
                      >
                        <Input
                          aria-label={`Key for ${title}`}
                          name="key"
                          required
                          maxLength={12}
                        />
                        <Button type="submit">Set key</Button>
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
                                persistDetails(section, position, {
                                  youtubeUrl: url,
                                });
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
                          <Button type="submit">Add link</Button>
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
      <Button className="mt-4" type="button" onClick={copySetlist}>
        Copy setlist
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        {copyStatus}
      </p>
    </section>
  );
}

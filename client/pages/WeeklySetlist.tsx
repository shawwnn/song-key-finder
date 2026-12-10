import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MOCK_WEEKLY_SETLIST } from "@/lib/mock-weekly-setlist";
import { formatSetlistMessage } from "@/lib/setlist-message";

const sections = ["praise", "worship"] as const;

export default function WeeklySetlist() {
  const sample = MOCK_WEEKLY_SETLIST;
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [copyStatus, setCopyStatus] = useState("");

  async function copySetlist() {
    const songs = sections.flatMap((section) =>
      sample[section].slots.map((song, position) => {
        const title = titles[`${section}-${position}`];
        const key = keys[`${section}-${position}`];
        return song
          ? { ...song, key: song.key ?? key }
          : title
            ? { title, key }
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
    <section className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8">
      <p className="text-sm text-primary">Sample week · {sample.serviceDate}</p>
      <h1 className="font-display text-3xl font-semibold">Weekly Setlist</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <Card key={section} className="p-4">
            <h2 className="text-lg font-semibold capitalize">{section}</h2>
            <p className="text-sm text-muted-foreground">
              {sample[section].leader?.name ?? "Open slot"}
            </p>
            <ol className="mt-3 divide-y border-t">
              {sample[section].slots.map((song, position) => {
                const slot = `${section}-${position}`;
                const title = song?.title ?? titles[slot];
                const key = song?.key ?? keys[slot];
                return (
                  <li key={slot} className="flex justify-between gap-2 py-3">
                    {title ? (
                      <span>{title}</span>
                    ) : (
                      <form
                        onSubmit={(event) => {
                          event.preventDefault();
                          const data = new FormData(event.currentTarget);
                          const title = String(data.get("title") ?? "").trim();
                          if (title) setTitles({ ...titles, [slot]: title });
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
                    {key && <small>{key}</small>}
                    {title && !key && (
                      <form
                        onSubmit={(event) => {
                          event.preventDefault();
                          const data = new FormData(event.currentTarget);
                          const value = String(data.get("key") ?? "").trim();
                          if (value) setKeys({ ...keys, [slot]: value });
                        }}
                      >
                        <small>Key pending</small>
                        <Input
                          aria-label={`Key for ${title}`}
                          name="key"
                          required
                          maxLength={12}
                        />
                        <Button type="submit">Set key</Button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ol>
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

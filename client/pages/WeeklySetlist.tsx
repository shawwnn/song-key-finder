import { Card } from "@/components/ui/card";
import { MOCK_WEEKLY_SETLIST } from "@/lib/mock-weekly-setlist";

const sections = ["praise", "worship"] as const;

export default function WeeklySetlist() {
  const sample = MOCK_WEEKLY_SETLIST;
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
              {sample[section].slots.map((song, position) => (
                <li key={position} className="flex justify-between gap-2 py-3">
                  <span>{song?.title ?? "Awaiting song"}</span>
                  <small>{song ? (song.key ?? "Key pending") : null}</small>
                </li>
              ))}
            </ol>
          </Card>
        ))}
      </div>
    </section>
  );
}

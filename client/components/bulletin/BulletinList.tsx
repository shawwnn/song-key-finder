import type { BulletinEntry } from "@shared/bulletin";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export function BulletinList({ entries }: { entries: BulletinEntry[] }) {
  return (
    <ol className="divide-y divide-border border-y border-border">
      {entries.map((entry) => (
        <li key={entry.id} className="grid gap-2 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
          <time dateTime={entry.published_at ?? undefined} className="text-sm text-muted-foreground">
            {entry.published_at ? dateFormat.format(new Date(entry.published_at)) : ""}
          </time>
          <div>
            <h3 className="font-display text-xl font-semibold text-foreground">{entry.title}</h3>
            <p className="mt-1 max-w-2xl leading-relaxed text-muted-foreground">{entry.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

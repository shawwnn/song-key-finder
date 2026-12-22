import type { DuplicatePreview } from "@/lib/song-bulletin";

export function SongImpact({ preview }: { preview: DuplicatePreview }) {
  return (
    <section className="space-y-3 rounded-lg border border-border p-4">
      <h3 className="font-semibold">Global impact</h3>
      <p className="text-sm text-muted-foreground">
        {preview.service_count} setlist entries · {preview.team_count} teams ·{" "}
        {preview.repertoire_count} repertoire entries
      </p>
      {preview.conflicts.length > 0 && (
        <p role="alert" className="text-sm text-destructive">
          Both songs appear in the same service. Correct those entries before
          merging.
        </p>
      )}
      <details>
        <summary className="cursor-pointer text-sm text-primary">
          Service details
        </summary>
        <ul className="mt-2 space-y-2 text-sm">
          {preview.services.map((service, index) => (
            <li key={index}>
              {service.service_date} · {service.team} · {service.section}{" "}
              {service.position}
              {preview.conflicts.includes(service.setlist_id) && " · Conflict"}
            </li>
          ))}
        </ul>
        {preview.service_count > preview.services.length && (
          <p className="text-sm text-muted-foreground">
            Showing the latest 200 entries.
          </p>
        )}
      </details>
    </section>
  );
}

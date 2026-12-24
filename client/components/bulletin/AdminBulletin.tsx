import { Button } from "@/components/ui/button";
import { useBulletinReview } from "@/lib/use-bulletin-review";
import { BulletinReviewItem } from "./BulletinReviewItem";

export function AdminBulletin() {
  const { entries, loading, busy, error, save, reload } = useBulletinReview();
  return (
    <section aria-labelledby="bulletin-admin" className="space-y-4">
      <h2 id="bulletin-admin" className="font-display text-2xl font-semibold">Bulletin review</h2>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {error && <Button variant="outline" onClick={() => void reload()}>Reload</Button>}
      {loading ? <p role="status">Loading bulletins…</p> : (
        <>
          {!entries.length && !error && <p className="text-muted-foreground">No bulletin drafts yet.</p>}
          {entries.map((entry) => (
            <BulletinReviewItem key={entry.id} entry={entry} busy={busy} onUpdate={save} />
          ))}
        </>
      )}
    </section>
  );
}

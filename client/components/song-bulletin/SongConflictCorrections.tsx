import { SongConflictCorrection } from "./SongConflictCorrection";

export function SongConflictCorrections({
  ids,
  refresh,
}: {
  ids: string[];
  refresh: () => void;
}) {
  if (!ids.length) return null;
  return (
    <section className="space-y-2">
      <h3 className="font-semibold">Conflicting services</h3>
      <p className="text-sm text-muted-foreground">
        Review the actual lineup before correcting a slot.
      </p>
      {ids.map((id) => (
        <SongConflictCorrection key={id} id={id} refresh={refresh} />
      ))}
    </section>
  );
}

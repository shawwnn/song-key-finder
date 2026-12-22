export function SongLeaderLabel({
  name,
  emptyLabel = "Not assigned",
}: {
  name?: string | null;
  emptyLabel?: string;
}) {
  return (
    <p className="text-sm text-muted-foreground">
      Song Leader ·{" "}
      <strong className="text-foreground">{name || emptyLabel}</strong>
    </p>
  );
}

export function SongLeaderLabel({ name }: { name?: string | null }) {
  return (
    <p className="text-sm text-muted-foreground">
      Song Leader ·{" "}
      <strong className="text-foreground">{name || "Not assigned"}</strong>
    </p>
  );
}

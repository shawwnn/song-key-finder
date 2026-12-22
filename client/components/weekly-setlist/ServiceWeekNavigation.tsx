import { Button } from "@/components/ui/button";

export function ServiceWeekNavigation({
  week,
  offset,
  onChange,
}: {
  week: { start: string; end: string };
  offset: number;
  onChange: (offset: number) => void;
}) {
  return (
    <nav
      aria-label="Service week"
      className="flex flex-wrap items-center gap-2"
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange(offset - 1)}
      >
        Previous week
      </Button>
      <span className="text-sm text-muted-foreground">
        {week.start} – {week.end}
      </span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange(offset + 1)}
      >
        Next week
      </Button>
      {offset !== 0 && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(0)}
        >
          This week
        </Button>
      )}
    </nav>
  );
}

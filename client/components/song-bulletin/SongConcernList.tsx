import type { DuplicateConcern } from "@/lib/song-bulletin";
import { Button } from "@/components/ui/button";

export function SongConcernList({
  concerns,
  selected,
  select,
  offset,
  page,
}: {
  concerns: DuplicateConcern[];
  selected: string | null;
  select: (id: string) => void;
  offset: number;
  page: (offset: number) => void;
}) {
  return (
    <section className="space-y-3">
      {concerns.map((concern) => (
        <Button
          key={concern.concern_id}
          variant="outline"
          className="h-auto w-full justify-start whitespace-normal text-left"
          aria-pressed={selected === concern.concern_id}
          onClick={() => select(concern.concern_id)}
        >
          {concern.title_a} / {concern.title_b}
        </Button>
      ))}
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={!offset}
          onClick={() => page(Math.max(0, offset - 50))}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          disabled={concerns.length < 50}
          onClick={() => page(offset + 50)}
        >
          Next
        </Button>
      </div>
    </section>
  );
}

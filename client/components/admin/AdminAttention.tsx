import { useState } from "react";
import { CircleAlert } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useBulletinDraftCount } from "@/lib/use-bulletin-draft-count";
import { useSongBulletinCount } from "@/lib/use-song-bulletin-count";

const controlClass =
  "inline-flex min-h-10 items-center gap-1.5 rounded-md border border-warning/40 bg-warning/10 px-2 text-sm font-medium text-warning hover:bg-warning/20 focus-visible:outline-2 focus-visible:outline-ring";

export function AdminAttention({ enabled }: { enabled: boolean }) {
  const duplicates = useSongBulletinCount(enabled);
  const drafts = useBulletinDraftCount(enabled);
  const [open, setOpen] = useState(false);
  const items = [
    ...(duplicates > 0
      ? [
          {
            title: "Song duplicates",
            count: duplicates,
            to: "/admin/song-duplicates",
          },
        ]
      : []),
    ...(drafts > 0
      ? [
          {
            title: "Bulletin review",
            count: drafts,
            to: "/admin#bulletin-review",
          },
        ]
      : []),
  ];

  if (!enabled || !items.length) return null;
  if (items.length === 1) {
    const item = items[0];
    return (
      <Link
        to={item.to}
        className={controlClass}
        aria-label={`${item.title}, ${item.count} to review`}
      >
        <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
        <span>{item.title}</span>
      </Link>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={controlClass}
          aria-label="Admin items needing attention"
        >
          <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
          <span>Needs review</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="space-y-3">
        <p className="font-semibold">Needs review</p>
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-3 rounded-md p-2 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span>{item.title}</span>
                <span className="text-muted-foreground">{item.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

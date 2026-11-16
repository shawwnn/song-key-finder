import type { MusicalKey } from "@/lib/mock-analysis";
import { cn } from "@/lib/utils";

export function formatMusicalKey(key: MusicalKey) {
  return `${key.tonic}${key.accidental ?? ""} ${key.mode.toLowerCase()}`;
}

interface KeyResultProps {
  musicalKey: MusicalKey;
  size?: "hero" | "compact";
}

export function KeyResult({ musicalKey, size = "hero" }: KeyResultProps) {
  const isHero = size === "hero";

  return (
    <div className="flex items-end gap-4 sm:gap-6">
      <p
        className={cn(
          "font-display font-semibold leading-none tracking-tight text-foreground",
          isHero ? "text-[clamp(5.5rem,20vw,10rem)]" : "text-6xl sm:text-7xl",
        )}
      >
        <span className="sr-only">{formatMusicalKey(musicalKey)}</span>
        <span aria-hidden="true">
          {musicalKey.tonic}
          {musicalKey.accidental && (
            <span className="text-primary">{musicalKey.accidental}</span>
          )}
        </span>
      </p>
      <p
        aria-hidden="true"
        className={cn(
          "pb-[0.35em] font-display font-medium text-primary",
          isHero ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl",
        )}
      >
        {musicalKey.mode}
      </p>
    </div>
  );
}

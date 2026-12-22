import { useEffect, useState } from "react";
import { readDuplicateCount } from "@/lib/song-bulletin-reads";

export function useSongBulletinCount(enabled: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) {
      setCount(0);
      return;
    }
    let active = true;
    let latest = 0;
    const refresh = async () => {
      const request = ++latest;
      try {
        const value = await readDuplicateCount();
        if (active && request === latest) setCount(value);
      } catch {
        // Keep the last known count until the connection returns.
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    window.addEventListener("song-bulletin-changed", refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("song-bulletin-changed", refresh);
    };
  }, [enabled]);
  return enabled ? count : 0;
}

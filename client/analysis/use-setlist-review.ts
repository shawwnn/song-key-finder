import { useState } from "react";
import type { SetlistComparison } from "@shared/setlist-comparison";
import { applySetlistReview, type ReviewTitleChoice } from "./apply-setlist-review";

export function useSetlistReview(item: string, initial: SetlistComparison, actions: {
  close: () => void; applied: () => void; title: (choice: ReviewTitleChoice) => void;
}) {
  const [comparison, setComparison] = useState(initial);
  const [useTitle, setTitle] = useState(false);
  const [key, setKey] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [count, setCount] = useState<number | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [busy, setBusy] = useState(false);

  function chooseTitle(value: boolean) { setTitle(value); setCount(null); }
  function chooseKey(value: string | null) { setKey(value); setCount(null); }

  async function apply(confirmed = false) {
    setBusy(true);
    setMessage("");
    try {
      const result = await applySetlistReview(item, comparison, useTitle, key, confirmed);
      if (result.kind === "changed") {
        if (!result.comparison || result.comparison.entry.status !== "complete") {
          setBlocked(true);
          setMessage("The link or result changed. Close this review and check the latest analysis.");
        } else {
          setComparison(result.comparison);
          setTitle(false); setKey(null); setCount(null);
          setMessage("This slot changed. Review the updated values before applying.");
        }
      } else if (result.kind === "confirm") {
        setCount(result.count);
      } else {
        if (result.kind === "title") actions.title(result.choice);
        else actions.applied();
        actions.close();
      }
    } catch {
      setMessage("Could not apply choices. Check the latest values and try again.");
    } finally {
      setBusy(false);
    }
  }
  return { comparison, useTitle, key, message, count, blocked, busy, chooseTitle, chooseKey, apply };
}

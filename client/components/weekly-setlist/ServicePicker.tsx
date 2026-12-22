import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { formatServiceDate } from "@/lib/service-date";
import { serviceTypeLabel } from "@/lib/service-type";
import { getUpcomingServices } from "@/lib/setlist-edit-api";
import type { SetlistSummary } from "@shared/weekly-setlist-edit";

export function ServicePicker() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [items, setItems] = useState<SetlistSummary[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState(false);

  useEffect(() => {
    let active = true;
    void getUpcomingServices()
      .then((page) => {
        if (active) {
          setItems(page.items);
          setHasMore(page.hasMore);
          setState("ready");
        }
      })
      .catch(() => active && setState("error"));
    return () => {
      active = false;
    };
  }, []);

  async function loadMore() {
    if (loadingMore) return;
    setLoadingMore(true);
    setMoreError(false);
    try {
      const page = await getUpcomingServices(items.length);
      setItems((previous) => [...previous, ...page.items]);
      setHasMore(page.hasMore);
    } catch {
      setMoreError(true);
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-2 px-4 pt-5 sm:px-6">
      <label htmlFor="browse-service">
        Browse current and upcoming services
      </label>
      <select
        id="browse-service"
        className="block h-10 w-full rounded-md border border-input bg-background px-3"
        value={id && items.some((item) => item.id === id) ? id : ""}
        disabled={state !== "ready" || !items.length}
        onChange={(event) => navigate(`/weekly-setlist/${event.target.value}`)}
      >
        <option value="">
          {state === "loading"
            ? "Loading services…"
            : items.length
              ? "Choose a service"
              : "No upcoming services"}
        </option>
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {serviceTypeLabel(item.serviceType, item.customServiceLabel)} ·{" "}
            {formatServiceDate(item.serviceDate)}
          </option>
        ))}
      </select>
      {state === "error" && <p role="alert">Services could not be loaded.</p>}
      {hasMore && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loadingMore}
          onClick={() => void loadMore()}
        >
          {loadingMore ? "Loading…" : "Load more services"}
        </Button>
      )}
      {moreError && (
        <p role="alert">More services could not be loaded. Try again.</p>
      )}
    </section>
  );
}

import { useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { formatShortServiceDate } from "@/lib/service-date";
import { serviceTypeLabel } from "@/lib/service-type";
import {
  getServiceNeighbors,
  getUpcomingServices,
} from "@/lib/setlist-edit-api";
import type { SetlistSummary } from "@shared/weekly-setlist-edit";

type ServiceOption = Pick<
  SetlistSummary,
  "id" | "serviceDate" | "serviceType" | "customServiceLabel"
>;

export function ServicePicker({ currentId }: { currentId?: string } = {}) {
  const navigate = useNavigate();
  const [items, setItems] = useState<ServiceOption[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState(false);
  const [neighbors, setNeighbors] = useState<{
    current: ServiceOption;
    previousId: string | null;
    nextId: string | null;
  } | null>(null);
  const [neighborError, setNeighborError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [listRetry, setListRetry] = useState(0);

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
  }, [listRetry]);

  useEffect(() => {
    if (!currentId) return;
    let active = true;
    void getServiceNeighbors(currentId)
      .then((result) => {
        if (active) {
          setNeighbors(result);
          setNeighborError(null);
        }
      })
      .catch(() => active && setNeighborError(currentId));
    return () => {
      active = false;
    };
  }, [currentId, retry]);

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

  const adjacent = neighbors?.current.id === currentId ? neighbors : null;
  const options =
    adjacent && !items.some((item) => item.id === currentId)
      ? [adjacent.current, ...items]
      : items;
  const selected = options.some((item) => item.id === currentId)
    ? currentId
    : "";
  const open = (id: string) =>
    navigate(`/weekly-setlist/${encodeURIComponent(id)}`);

  return (
    <section
      aria-label="Service navigation"
      className="mx-auto w-full max-w-5xl space-y-3 px-4 pt-5 sm:px-6"
    >
      <label
        htmlFor="browse-service"
        className="flex items-center gap-2 text-sm font-semibold"
      >
        <CalendarDays aria-hidden="true" className="size-4 text-primary" />
        Select service date
      </label>
      <select
        id="browse-service"
        className="block h-12 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-ring"
        value={selected ?? ""}
        disabled={state !== "ready" || !options.length}
        onChange={(event) => {
          if (event.target.value) open(event.target.value);
        }}
      >
        <option value="">
          {state === "loading"
            ? "Loading services…"
            : options.length
              ? "Choose a service"
              : "No upcoming services"}
        </option>
        {options.map((item) => (
          <option key={item.id} value={item.id}>
            {formatShortServiceDate(item.serviceDate)} ·{" "}
            {serviceTypeLabel(item.serviceType, item.customServiceLabel)}
          </option>
        ))}
      </select>
      {currentId && (
        <nav
          aria-label="Adjacent services"
          className="grid grid-cols-2 gap-2 sm:flex"
        >
          <Button
            type="button"
            variant="outline"
            className="h-11 px-3"
            disabled={!adjacent?.previousId}
            onClick={() => adjacent?.previousId && open(adjacent.previousId)}
          >
            <ChevronLeft aria-hidden="true" /> Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 px-3"
            disabled={!adjacent?.nextId}
            onClick={() => adjacent?.nextId && open(adjacent.nextId)}
          >
            Next <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      )}
      {state === "error" && (
        <p role="alert">
          Services could not be loaded.{" "}
          <Button
            type="button"
            variant="link"
            onClick={() => {
              setState("loading");
              setListRetry((n) => n + 1);
            }}
          >
            Retry
          </Button>
        </p>
      )}
      {neighborError === currentId && currentId && (
        <p role="alert">
          Service navigation could not be loaded.{" "}
          <Button
            type="button"
            variant="link"
            onClick={() => {
              setNeighborError(null);
              setRetry((n) => n + 1);
            }}
          >
            Retry
          </Button>
        </p>
      )}
      {hasMore && (
        <Button
          type="button"
          variant="ghost"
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

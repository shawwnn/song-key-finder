import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ServiceWeekNavigation } from "./ServiceWeekNavigation";
import {
  currentServiceWeek,
  formatServiceDate,
  shiftServiceWeek,
} from "@/lib/service-date";
import { serviceTypeLabel } from "@/lib/service-type";
import { getServicesForWeek } from "@/lib/setlist-edit-api";
import type { SetlistSummary } from "@shared/weekly-setlist-edit";

export function ServicePicker() {
  const navigate = useNavigate();
  const [offset, setOffset] = useState(0);
  const [base] = useState(() => currentServiceWeek());
  const week = shiftServiceWeek(base, offset);
  const [items, setItems] = useState<SetlistSummary[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    let active = true;
    setState("loading");
    void getServicesForWeek(week.start, week.end)
      .then((next) => {
        if (active) {
          setItems(next);
          setState("ready");
        }
      })
      .catch(() => active && setState("error"));
    return () => {
      active = false;
    };
  }, [week.start, week.end]);
  return (
    <section className="mx-auto w-full max-w-5xl space-y-2 px-4 pt-5 sm:px-6">
      <ServiceWeekNavigation week={week} offset={offset} onChange={setOffset} />
      <label htmlFor="browse-service">Browse service setlists</label>
      <select
        id="browse-service"
        className="block h-10 w-full rounded-md border border-input bg-background px-3"
        value=""
        disabled={state !== "ready" || !items.length}
        onChange={(event) => navigate(`/weekly-setlist/${event.target.value}`)}
      >
        <option value="">
          {state === "loading"
            ? "Loading services…"
            : items.length
              ? "Choose a service"
              : "No services this week"}
        </option>
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {serviceTypeLabel(item.serviceType, item.customServiceLabel)} ·{" "}
            {formatServiceDate(item.serviceDate)}
          </option>
        ))}
      </select>
      {state === "error" && <p role="alert">Services could not be loaded.</p>}
    </section>
  );
}

// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
const repo = vi.hoisted(() => ({
  listServiceTeams: vi.fn(),
  createServiceSetlist: vi.fn(),
}));
vi.mock("@/lib/service-setlist-api", () => repo);
import { AdminServiceCreator } from "./AdminServiceCreator";

it("creates a separately labeled service for the selected date and team", async () => {
  repo.listServiceTeams.mockResolvedValue([
    { id: "team-1", name: "Music team" },
  ]);
  repo.createServiceSetlist.mockResolvedValue("service-1");
  const onCreated = vi.fn();
  render(
    <AdminServiceCreator onCreated={onCreated} defaultDate="2026-12-27" />,
  );
  await screen.findByRole("option", { name: "Music team" });
  expect(
    (screen.getByLabelText("Service type") as HTMLSelectElement).value,
  ).toBe("sunday_celebration");
  fireEvent.change(screen.getByLabelText("Service date"), {
    target: { value: "2026-12-24" },
  });
  fireEvent.change(screen.getByLabelText("Service type"), {
    target: { value: "others" },
  });
  fireEvent.change(screen.getByLabelText("Custom service label"), {
    target: { value: "Youth gathering" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Create setlist" }));
  await waitFor(() =>
    expect(onCreated).toHaveBeenCalledWith("service-1", "2026-12-24"),
  );
  expect(repo.createServiceSetlist).toHaveBeenCalledWith({
    teamId: "team-1",
    date: "2026-12-24",
    type: "others",
    customLabel: "Youth gathering",
  });
});

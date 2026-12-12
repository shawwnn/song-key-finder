// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

const repositoryMocks = vi.hoisted(() => ({ readTeamSongRecency: vi.fn() }));
vi.mock("@/lib/weekly-setlist-repository", () => repositoryMocks);

import { TeamRecencyCard } from "./TeamRecencyCard";

it("puts never-performed songs first", async () => {
  repositoryMocks.readTeamSongRecency.mockResolvedValue([
    {
      songId: "new",
      title: "New Song",
      lastPerformedOn: "2026-12-01",
      timesPerformed: 1,
    },
    {
      songId: "none",
      title: "Forgotten Song",
      lastPerformedOn: null,
      timesPerformed: 0,
    },
    {
      songId: "old",
      title: "Old Song",
      lastPerformedOn: "2026-01-01",
      timesPerformed: 1,
    },
  ]);
  render(<TeamRecencyCard teamId="team-1" />);
  const items = await screen.findAllByRole("listitem");
  expect(items.map((item) => item.textContent)).toEqual([
    "Forgotten Song · No history",
    "Old Song · last 2026-01-01 · 1 times",
    "New Song · last 2026-12-01 · 1 times",
  ]);
});

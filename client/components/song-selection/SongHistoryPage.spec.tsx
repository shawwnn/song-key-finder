// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import SongHistoryPage from "@/pages/SongHistoryPage";
import { SongHistoryProvider } from "./SongHistoryProvider";

vi.mock("@/lib/song-selection-repository", () => ({
  readSongHistory: async () => [
    {
      itemId: "one",
      serviceDate: "2026-12-01",
      section: "praise",
      sectionLeader: "Rara",
      key: "G",
      youtubeUrl: null,
      artist: null,
    },
  ],
}));
afterEach(cleanup);

it("shows refreshed history without offering an unbound selection", async () => {
  render(
    <MemoryRouter
      initialEntries={["/weekly-setlist/history/song?setlist=list"]}
    >
      <SongHistoryProvider>
        <Routes>
          <Route
            path="/weekly-setlist/history/:songId"
            element={<SongHistoryPage />}
          />
        </Routes>
      </SongHistoryProvider>
    </MemoryRouter>,
  );
  await screen.findByText("Section leader · Rara");
  expect(
    screen.queryByRole("button", { name: /Use version recorded/ }),
  ).toBeNull();
});

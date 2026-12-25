// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import SongHistoryPage from "@/pages/SongHistoryPage";
import { SharedSongSlot } from "./SharedSongSlot";
import { SongHistoryProvider } from "./SongHistoryProvider";

vi.mock("@/lib/shared-song-tool", () => ({
  readSharedSongTool: async () => [{
    item_id: "item", song_id: "song", version_id: "version", service_date: "2026-12-01",
    section: "praise", section_leader: "Rara", song_leader: "Kiro", service_key: "G",
    youtube_url: null, artist: null,
  }],
}));
afterEach(cleanup);

it("opens read-only history without offering version changes", async () => {
  render(
    <MemoryRouter>
      <SongHistoryProvider>
        <Routes>
          <Route path="/" element={
            <SharedSongSlot setlistId="list" section="praise" position={1}
              song={{ songId: "song", title: "Amazing Grace" }} editable={false} onSaved={() => {}} />
          } />
          <Route path="/weekly-setlist/history/:songId" element={<SongHistoryPage />} />
        </Routes>
      </SongHistoryProvider>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: "View history for Amazing Grace" }));
  await screen.findByText("Kiro");
  expect(screen.queryByRole("button", { name: "Use this version" })).toBeNull();
});

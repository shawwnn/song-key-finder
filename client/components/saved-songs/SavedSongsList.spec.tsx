// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const repositoryMocks = vi.hoisted(() => ({ listSavedSongs: vi.fn() }));

vi.mock("@/lib/saved-songs-repository", () => ({
  listSavedSongs: repositoryMocks.listSavedSongs,
}));

import { SavedSongsList } from "./SavedSongsList";

function renderList() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <SavedSongsList userId="00000000-0000-4000-8000-000000000001" />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("SavedSongsList", () => {
  it("shows an empty state after loading no personal songs", async () => {
    repositoryMocks.listSavedSongs.mockResolvedValue([]);
    renderList();
    expect(screen.getByText("Loading your saved songs…")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "No saved songs yet" })).toBeInTheDocument();
  });

  it("shows only the returned personal records", async () => {
    repositoryMocks.listSavedSongs.mockResolvedValue([{
      id: "00000000-0000-4000-8000-000000000002",
      userId: "00000000-0000-4000-8000-000000000001",
      songTitle: "Blue in Green",
      keyTonic: "D",
      mode: "Minor",
      sourceUrl: null,
      createdAt: "2026-11-23T00:00:00.000Z",
    }]);
    renderList();
    expect(await screen.findByText("Blue in Green")).toBeInTheDocument();
    expect(screen.getByText("D Minor")).toBeInTheDocument();
  });

  it("offers retry after a load failure", async () => {
    repositoryMocks.listSavedSongs.mockRejectedValueOnce(new Error("offline")).mockResolvedValue([]);
    renderList();
    expect(await screen.findByText("We could not load your saved songs.")).toBeInTheDocument();
    screen.getByRole("button", { name: "Retry" }).click();
    await waitFor(() => expect(repositoryMocks.listSavedSongs).toHaveBeenCalledTimes(2));
  });
});

// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const repositoryMocks = vi.hoisted(() => ({
  deleteSavedSong: vi.fn(),
  listSavedSongs: vi.fn(),
  updateSavedSong: vi.fn(),
}));
const toastMocks = vi.hoisted(() => ({ success: vi.fn() }));

vi.mock("@/lib/saved-songs-repository", () => ({
  deleteSavedSong: repositoryMocks.deleteSavedSong,
  listSavedSongs: repositoryMocks.listSavedSongs,
  updateSavedSong: repositoryMocks.updateSavedSong,
  SavedSongsRequestError: class SavedSongsRequestError extends Error {},
  SavedSongsUnavailableError: class SavedSongsUnavailableError extends Error {},
}));
vi.mock("sonner", () => ({ toast: toastMocks }));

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
  const song = {
    id: "00000000-0000-4000-8000-000000000002",
    userId: "00000000-0000-4000-8000-000000000001",
    songTitle: "Blue in Green",
    keyTonic: "D" as const,
    mode: "Minor" as const,
    sourceUrl: null,
    createdAt: "2026-11-23T00:00:00.000Z",
  };

  it("shows an empty state after loading no personal songs", async () => {
    repositoryMocks.listSavedSongs.mockResolvedValue([]);
    renderList();
    expect(screen.getByText("Loading your saved songs…")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "No saved songs yet" })).toBeInTheDocument();
  });

  it("shows only the returned personal records", async () => {
    repositoryMocks.listSavedSongs.mockResolvedValue([song]);
    renderList();
    expect((await screen.findAllByText("Blue in Green"))[0]).toBeInTheDocument();
    expect(screen.getByLabelText("D Minor")).toBeInTheDocument();
  });

  it("offers retry after a load failure", async () => {
    repositoryMocks.listSavedSongs.mockRejectedValueOnce(new Error("offline")).mockResolvedValue([]);
    renderList();
    expect(await screen.findByText("We could not load your saved songs.")).toBeInTheDocument();
    screen.getByRole("button", { name: "Retry" }).click();
    await waitFor(() => expect(repositoryMocks.listSavedSongs).toHaveBeenCalledTimes(2));
  });

  it("edits a saved song", async () => {
    repositoryMocks.listSavedSongs.mockResolvedValue([song]);
    repositoryMocks.updateSavedSong.mockResolvedValue({ ...song, songTitle: "Blue in Gold" });
    renderList();

    fireEvent.click(await screen.findByRole("button", { name: /edit blue in green/i }));
    fireEvent.change(screen.getByLabelText("Song title"), { target: { value: "Blue in Gold" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(repositoryMocks.updateSavedSong).toHaveBeenCalledWith(song.id, {
      songTitle: "Blue in Gold",
      artist: null,
      keyTonic: "D",
      mode: "Minor",
      sourceUrl: null,
    }));
    expect(toastMocks.success).toHaveBeenCalledWith("Blue in Gold updated");
  });

  it("requires confirmation before deleting a saved song", async () => {
    repositoryMocks.listSavedSongs.mockResolvedValue([song]);
    repositoryMocks.deleteSavedSong.mockResolvedValue(undefined);
    renderList();

    fireEvent.click(await screen.findByRole("button", { name: /delete blue in green/i }));
    expect(screen.getByRole("heading", { name: "Delete this saved song?" })).toBeInTheDocument();
    expect(repositoryMocks.deleteSavedSong).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Delete song" }));

    await waitFor(() => expect(repositoryMocks.deleteSavedSong).toHaveBeenCalledWith(song.id));
    expect(toastMocks.success).toHaveBeenCalledWith("Blue in Green deleted");
  });

  it("sends a chosen spelling when editing a personal saved song", async () => {
    repositoryMocks.listSavedSongs.mockResolvedValue([song]);
    repositoryMocks.updateSavedSong.mockResolvedValue(song);
    renderList();
    fireEvent.click(await screen.findByRole("button", { name: /edit blue in green/i }));
    fireEvent.change(screen.getByLabelText("Song title"), { target: { value: "i LOVE grace" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Keep my spelling" }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(repositoryMocks.updateSavedSong).toHaveBeenCalledWith(
      song.id, expect.objectContaining({ songTitle: "i LOVE grace", titleSpellingOverride: true }),
    ));
  });
});

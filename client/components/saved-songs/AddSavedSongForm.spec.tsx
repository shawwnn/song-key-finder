// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const repositoryMocks = vi.hoisted(() => ({ createSavedSong: vi.fn() }));
const toastMocks = vi.hoisted(() => ({ success: vi.fn() }));

vi.mock("@/lib/saved-songs-repository", () => ({
  createSavedSong: repositoryMocks.createSavedSong,
  SavedSongsRequestError: class SavedSongsRequestError extends Error {},
  SavedSongsUnavailableError: class SavedSongsUnavailableError extends Error {},
}));
vi.mock("sonner", () => ({ toast: toastMocks }));

import { AddSavedSongForm } from "./AddSavedSongForm";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("AddSavedSongForm", () => {
  it("shows field errors instead of sending incomplete data", () => {
    render(<AddSavedSongForm userId="00000000-0000-4000-8000-000000000001" />);
    fireEvent.click(screen.getByRole("button", { name: "Save song" }));
    expect(screen.getByText("Enter a song title.")).toBeInTheDocument();
    expect(screen.getByText("Choose a valid musical key.")).toBeInTheDocument();
    expect(repositoryMocks.createSavedSong).not.toHaveBeenCalled();
  });

  it("saves normalized valid manual input", async () => {
    repositoryMocks.createSavedSong.mockResolvedValue({});
    render(<AddSavedSongForm userId="00000000-0000-4000-8000-000000000001" />);
    fireEvent.change(screen.getByLabelText("Song title"), { target: { value: "  Test song  " } });
    fireEvent.change(screen.getByLabelText("Key"), { target: { value: "C" } });
    fireEvent.change(screen.getByLabelText("Mode"), { target: { value: "Major" } });
    fireEvent.change(screen.getByLabelText(/YouTube URL/), { target: { value: "youtu.be/dQw4w9WgXcQ" } });
    fireEvent.click(screen.getByRole("button", { name: "Save song" }));

    await waitFor(() => expect(repositoryMocks.createSavedSong).toHaveBeenCalledWith({
      songTitle: "Test song",
      artist: null,
      keyTonic: "C",
      mode: "Major",
      sourceUrl: "https://youtu.be/dQw4w9WgXcQ",
    }, "00000000-0000-4000-8000-000000000001", expect.any(String)));
    expect(screen.getByRole("status")).toHaveTextContent("Song saved to your library.");
    expect(toastMocks.success).toHaveBeenCalledWith("Test song added");
  });
});

it("saves an explicitly selected title spelling", async () => {
  repositoryMocks.createSavedSong.mockResolvedValue({});
  render(<AddSavedSongForm userId="00000000-0000-4000-8000-000000000001" />);
  fireEvent.change(screen.getByLabelText("Song title"), { target: { value: "i LOVE grace" } });
  fireEvent.click(screen.getByRole("checkbox", { name: "Keep my spelling" }));
  fireEvent.change(screen.getByLabelText("Key"), { target: { value: "C" } });
  fireEvent.click(screen.getByRole("button", { name: "Save song" }));
  await waitFor(() => expect(repositoryMocks.createSavedSong).toHaveBeenCalledWith(
    expect.objectContaining({ songTitle: "i LOVE grace", titleSpellingOverride: true }),
    expect.any(String), expect.any(String),
  ));
});

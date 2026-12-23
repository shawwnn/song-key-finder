// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const repositoryMocks = vi.hoisted(() => ({
  deleteSavedSongAsAdmin: vi.fn(),
  listAdminSavedSongs: vi.fn(),
  updateSavedSongAsAdmin: vi.fn(),
}));

vi.mock("@/lib/admin-saved-songs-repository", () => repositoryMocks);
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

import { AdminSavedSongsList } from "./AdminSavedSongsList";

const song = {
  id: "00000000-0000-4000-8000-000000000001",
  userId: "00000000-0000-4000-8000-000000000002",
  ownerName: "Shawn Logan Angelo Lapuz",
  ownerEmail: "shangel.lapuz@gmail.com",
  songTitle: "Blue in Green",
  artist: null,
  keyTonic: "D" as const,
  mode: "Minor" as const,
  sourceUrl: null,
  createdAt: "2026-12-03T00:00:00.000Z",
};

function renderList() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminSavedSongsList />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("AdminSavedSongsList", () => {
  it("shows owner context for an admin-visible row", async () => {
    repositoryMocks.listAdminSavedSongs.mockResolvedValue([song]);
    renderList();
    expect(await screen.findByText("Shawn Logan Angelo Lapuz")).toBeInTheDocument();
    expect(screen.getByText("shangel.lapuz@gmail.com")).toBeInTheDocument();
  });

  it("searches by owner email without exposing the owner ID", async () => {
    repositoryMocks.listAdminSavedSongs.mockResolvedValue([song]);
    renderList();
    const search = await screen.findByRole("textbox", {
      name: "Search title, artist, owner name, or email",
    });

    fireEvent.change(search, { target: { value: "shangel.lapuz@gmail.com" } });

    expect(screen.getByText("Blue in Green")).toBeInTheDocument();
    expect(screen.queryByText(/00000000/)).not.toBeInTheDocument();
  });

  it("uses the admin update repository after validation", async () => {
    repositoryMocks.listAdminSavedSongs.mockResolvedValue([song]);
    repositoryMocks.updateSavedSongAsAdmin.mockResolvedValue(song);
    renderList();
    fireEvent.click(await screen.findByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Song title"), { target: { value: "Blue in Gold" } });
    fireEvent.click(screen.getByRole("button", { name: "Save admin edit" }));
    await waitFor(() =>
      expect(repositoryMocks.updateSavedSongAsAdmin).toHaveBeenCalledWith(
        song.id,
        expect.anything(),
        expect.any(String),
      ),
    );
  });

  it("requires confirmation before an admin delete", async () => {
    repositoryMocks.listAdminSavedSongs.mockResolvedValue([song]);
    repositoryMocks.deleteSavedSongAsAdmin.mockResolvedValue({ deleted: true, replayed: false });
    renderList();
    fireEvent.click(await screen.findByRole("button", { name: "Delete" }));
    expect(screen.getByRole("heading", { name: "Delete another user's saved song?" })).toBeInTheDocument();
    expect(repositoryMocks.deleteSavedSongAsAdmin).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Delete song" }));
    await waitFor(() =>
      expect(repositoryMocks.deleteSavedSongAsAdmin).toHaveBeenCalledWith(
        song.id,
        expect.any(String),
      ),
    );
  });

  it("sends the admin's explicit spelling choice", async () => {
    repositoryMocks.listAdminSavedSongs.mockResolvedValue([song]);
    repositoryMocks.updateSavedSongAsAdmin.mockResolvedValue(song);
    renderList();
    fireEvent.click(await screen.findByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Song title"), { target: { value: "i LOVE grace" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Keep my spelling" }));
    fireEvent.click(screen.getByRole("button", { name: "Save admin edit" }));
    await waitFor(() => expect(repositoryMocks.updateSavedSongAsAdmin).toHaveBeenCalledWith(
      song.id, expect.objectContaining({ songTitle: "i LOVE grace", titleSpellingOverride: true }), expect.any(String),
    ));
  });
});

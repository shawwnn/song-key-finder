// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  readPendingSavedSong,
  storePendingSavedSong,
} from "@/lib/pending-saved-song";

const authMocks = vi.hoisted(() => ({
  value: {
    status: "signedIn",
    user: { id: "00000000-0000-4000-8000-000000000001" },
    signInWithGoogle: vi.fn(),
  },
}));
const repositoryMocks = vi.hoisted(() => ({ createSavedSong: vi.fn() }));

vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => authMocks.value }));
vi.mock("@/lib/saved-songs-repository", () => ({
  createSavedSong: repositoryMocks.createSavedSong,
  SavedSongsRequestError: class SavedSongsRequestError extends Error {},
  SavedSongsUnavailableError: class SavedSongsUnavailableError extends Error {},
}));

import { SaveAnalysisResult } from "./SaveAnalysisResult";

const song = {
  keyTonic: "F" as const,
  mode: "Minor" as const,
  sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
};

function renderSave(restored = false) {
  return render(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <SaveAnalysisResult song={song} restored={restored} />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  authMocks.value = {
    status: "signedIn",
    user: { id: "00000000-0000-4000-8000-000000000001" },
    signInWithGoogle: vi.fn(),
  };
});

it("keeps Analyze Smart fill available and asks before replacing a title", async () => {
  const fetch = vi.fn().mockResolvedValue({
    ok: true, json: async () => ({ title: "Channel - YouTube Song", author_name: "Channel" }),
  });
  vi.stubGlobal("fetch", fetch);
  renderSave();
  fireEvent.click(screen.getByRole("button", { name: "Save key" }));
  fireEvent.change(screen.getByLabelText("Song title"), { target: { value: "My Song" } });
  fireEvent.click(screen.getByRole("button", { name: "Smart fill" }));
  fireEvent.click(screen.getByRole("button", { name: "Keep my title" }));
  expect(fetch).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Song title")).toHaveValue("My Song");
  fireEvent.click(screen.getByRole("button", { name: "Smart fill" }));
  fireEvent.click(screen.getByRole("button", { name: "Replace with Smart fill" }));
  await waitFor(() => expect(screen.getByLabelText("Song title")).toHaveValue("YouTube Song"));
  expect(screen.getByLabelText("Artist")).toHaveValue("Channel");
  expect(repositoryMocks.createSavedSong).not.toHaveBeenCalled();
});

describe("SaveAnalysisResult", () => {
  it("requires a title and explicitly saves an authenticated result", async () => {
    repositoryMocks.createSavedSong.mockResolvedValue({});
    renderSave();
    fireEvent.click(screen.getByRole("button", { name: "Save key" }));
    fireEvent.click(screen.getByRole("button", { name: "Save to library" }));
    expect(screen.getByRole("status")).toHaveTextContent("Enter a song title.");

    fireEvent.change(screen.getByLabelText("Song title"), {
      target: { value: "Test analysis" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save to library" }));
    await waitFor(() =>
      expect(repositoryMocks.createSavedSong).toHaveBeenCalledWith(
        {
          songTitle: "Test analysis",
          artist: null,
          keyTonic: "F",
          mode: "Minor",
          sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        },
        "00000000-0000-4000-8000-000000000001",
        expect.any(String),
      ),
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Song saved to your library.",
    );
    const savedButton = screen.getByRole("button", {
      name: "Saved to library",
    });
    expect(savedButton).toBeDisabled();
    fireEvent.click(savedButton);
    expect(repositoryMocks.createSavedSong).toHaveBeenCalledOnce();
  });

  it("stores a short-lived handoff and starts Google sign-in when signed out", async () => {
    const signInWithGoogle = vi.fn().mockResolvedValue({});
    authMocks.value = { status: "signedOut", user: null, signInWithGoogle };
    renderSave();
    fireEvent.click(screen.getByRole("button", { name: "Save key" }));

    await waitFor(() =>
      expect(signInWithGoogle).toHaveBeenCalledWith("/analyze"),
    );
    expect(readPendingSavedSong()).toMatchObject({
      status: "ready",
      value: {
        keyTonic: "F",
        mode: "Minor",
        sourceUrl: song.sourceUrl,
        idempotencyKey: expect.any(String),
      },
    });
    expect(repositoryMocks.createSavedSong).not.toHaveBeenCalled();
  });

  it("locks a restored OAuth save after success", async () => {
    repositoryMocks.createSavedSong.mockResolvedValue({});
    storePendingSavedSong(song);
    renderSave(true);
    fireEvent.change(screen.getByLabelText("Song title"), {
      target: { value: "Restored analysis" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save to library" }));

    expect(
      await screen.findByText("Song saved to your library."),
    ).toBeInTheDocument();
    const savedButton = screen.getByRole("button", {
      name: "Saved to library",
    });
    expect(savedButton).toBeDisabled();
    fireEvent.click(savedButton);
    expect(repositoryMocks.createSavedSong).toHaveBeenCalledOnce();
  });

  it("does not offer a broken sign-in path when the feature is unconfigured", () => {
    authMocks.value = {
      status: "unconfigured",
      user: null,
      signInWithGoogle: vi.fn(),
    };
    renderSave();
    fireEvent.click(screen.getByRole("button", { name: "Save key" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Saved Songs is not configured in this environment yet.",
    );
  });

  it("hides the save action for an access-denied account", () => {
    authMocks.value = {
      status: "accessDenied",
      user: null,
      signInWithGoogle: vi.fn(),
    };
    renderSave();
    expect(
      screen.queryByRole("button", { name: "Save key" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Saving is unavailable",
    );
  });

  it("clears a restored handoff when the user cancels", () => {
    storePendingSavedSong(song);
    renderSave(true);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(readPendingSavedSong()).toEqual({ status: "missing" });
  });
});

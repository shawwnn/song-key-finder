// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

const database = vi.hoisted(() => ({
  upsert: vi.fn(),
  select: vi.fn(),
  single: vi.fn(),
}));
vi.mock("@/lib/supabase", () => ({ supabase: { from: () => database } }));
vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({
    status: "signedIn",
    user: { id: "00000000-0000-4000-8000-000000000001" },
  }),
}));
const toast = vi.hoisted(() => ({ success: vi.fn() }));
vi.mock("sonner", () => ({ toast }));
import { SaveAnalysisResult } from "./SaveAnalysisResult";

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  sessionStorage.clear();
});

function submitSave() {
  database.upsert.mockReturnValue(database);
  database.select.mockReturnValue(database);
  render(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <SaveAnalysisResult
          song={{
            keyTonic: "D",
            mode: "Major",
            sourceUrl: "https://youtu.be/dQw4w9WgXcQ",
          }}
        />
      </QueryClientProvider>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Save key" }));
  fireEvent.change(screen.getByLabelText("Song title"), {
    target: { value: "My analysis" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save to library" }));
}

describe("Analyze save through the real repository", () => {
  it.each([
    ["42501", "database refused access"],
    ["PGRST204", "schema is unavailable or out of date"],
    ["23514", "database rejected the song details"],
  ])(
    "shows safe, actionable database feedback for %s",
    async (code, message) => {
      database.single.mockResolvedValue({
        data: null,
        error: {
          code,
          message: "private database details",
          details: "private row contents",
        },
      });
      submitSave();
      const feedback = await screen.findByText(new RegExp(message));
      expect(feedback).toHaveTextContent(`[${code}]`);
      expect(feedback).not.toHaveTextContent("private");
      expect(toast.success).not.toHaveBeenCalled();
      expect(screen.getByLabelText("Song title")).toHaveValue("My analysis");
      expect(
        screen.getByRole("button", { name: "Save to library" }),
      ).toBeEnabled();
    },
  );

  it("shows connection failure and retains the title for retry", async () => {
    database.single.mockRejectedValue(
      new TypeError("private transport details"),
    );
    submitSave();
    expect(await screen.findByText(/\[NETWORK\]/)).toHaveTextContent(
      "Check your connection",
    );
    expect(toast.success).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Song title")).toHaveValue("My analysis");
  });

  it("inserts an analysis without artist after both validation passes", async () => {
    database.single.mockResolvedValue({
      data: {
        id: "saved",
        user_id: "00000000-0000-4000-8000-000000000001",
        song_title: "My analysis",
        artist: null,
        key_tonic: "D",
        mode: "Major",
        source_url: "https://youtu.be/dQw4w9WgXcQ",
        created_at: "2026-11-23T00:00:00Z",
      },
      error: null,
    });
    submitSave();
    expect(
      await screen.findByText("Song saved to your library."),
    ).toBeInTheDocument();
    expect(database.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        artist: null,
        song_title: "My analysis",
        key_tonic: "D",
        mode: "Major",
        idempotency_key: expect.any(String),
      }),
      { onConflict: "idempotency_key" },
    );
    expect(toast.success).toHaveBeenCalledWith("My analysis added");
  });
});

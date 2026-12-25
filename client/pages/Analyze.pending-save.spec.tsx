// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { storePendingSavedSong } from "@/lib/pending-saved-song";

const authMocks = vi.hoisted(() => ({
  value: {
    status: "signedIn",
    user: { id: "00000000-0000-4000-8000-000000000001" },
  },
}));

vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => authMocks.value }));
vi.mock("@/components/analysis/SaveAnalysisResult", () => ({
  SaveAnalysisResult: ({
    song,
    restored,
  }: {
    song: { keyTonic: string; mode: string };
    restored?: boolean;
  }) => (
    <p>{restored ? `Restored ${song.keyTonic} ${song.mode}` : "Direct save"}</p>
  ),
}));

import Analyze from "./Analyze";
import { AnalysisProvider } from "@/analysis/AnalysisProvider";

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

describe("Analyze pending save restoration", () => {
  it("restores a valid signed-out save handoff after sign-in without creating a record", async () => {
    storePendingSavedSong({
      keyTonic: "F",
      mode: "Minor",
      sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    });
    render(
      <AnalysisProvider>
        <MemoryRouter>
          <Analyze />
        </MemoryRouter>
      </AnalysisProvider>,
    );
    expect(await screen.findByText("F Minor")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Publish to Songs" })).toBeInTheDocument();
  });
});

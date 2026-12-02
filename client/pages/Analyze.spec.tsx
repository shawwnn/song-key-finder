// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AuthProvider } from "@/auth/AuthProvider";
import Analyze from "./Analyze";
import { AnalysisProvider } from "@/analysis/AnalysisProvider";

const VALID_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

function renderAnalyze() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthProvider>
        <AnalysisProvider>
          <MemoryRouter>
            <Analyze />
          </MemoryRouter>
        </AnalysisProvider>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Analyze prototype flow", () => {
  it("keeps Analyze disabled until the URL is valid", () => {
    renderAnalyze();

    const submit = screen.getByRole("button", { name: "Analyze" });
    expect(submit).toBeDisabled();

    fireEvent.change(screen.getByLabelText("YouTube link"), {
      target: { value: VALID_URL },
    });

    expect(submit).toBeEnabled();
  });

  it("shows live-provider processing and renders the returned key", async () => {
    renderAnalyze();
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ status: "processing", analysisToken: "token" }),
            { status: 202 },
          ),
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              status: "complete",
              analysisToken: "token",
              key: { tonic: "F", mode: "Minor", confidence: 0.8 },
            }),
          ),
        ),
    );

    fireEvent.change(screen.getByLabelText("YouTube link"), {
      target: { value: VALID_URL },
    });
    fireEvent.click(screen.getByRole("button", { name: "Analyze" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Preparing your YouTube link",
    );
    await waitFor(
      () =>
        expect(
          screen.getByText("Estimated confidence: 80%"),
        ).toBeInTheDocument(),
      { timeout: 4000 },
    );
  });

  it("shows provider errors", async () => {
    renderAnalyze();
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              status: "failed",
              analysisToken: "",
              error: { code: "RATE_LIMITED", message: "Try again later" },
            }),
            { status: 429 },
          ),
        ),
    );
    fireEvent.change(screen.getByLabelText("YouTube link"), {
      target: { value: VALID_URL },
    });
    fireEvent.click(screen.getByRole("button", { name: "Analyze" }));
    await waitFor(() =>
      expect(screen.getByText("Try again later")).toBeInTheDocument(),
    );
  });

  it("asks for confirmation before stopping an active analysis", async () => {
    renderAnalyze();
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify({ status: "processing", analysisToken: "token" }),
            { status: 202 },
          ),
        ),
    );

    fireEvent.change(screen.getByLabelText("YouTube link"), {
      target: { value: VALID_URL },
    });
    fireEvent.click(screen.getByRole("button", { name: "Analyze" }));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Stop analysis" }),
      ).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole("button", { name: "Stop analysis" }));
    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toHaveTextContent("Stop this analysis?");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Keep waiting" }),
    );
    expect(
      screen.getByRole("button", { name: "Stop analysis" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Stop analysis" }));
    fireEvent.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: "Stop analysis",
      }),
    );
    expect(screen.getByText(/This analysis was stopped/)).toBeInTheDocument();
  });
});

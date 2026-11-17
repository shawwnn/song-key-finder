// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import Analyze from "./Analyze";

const VALID_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

function renderAnalyze() {
  return render(
    <MemoryRouter>
      <Analyze />
    </MemoryRouter>,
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

  it("shows the mock processing state and supports cancellation", () => {
    renderAnalyze();
    vi.useFakeTimers();

    fireEvent.change(screen.getByLabelText("YouTube link"), {
      target: { value: VALID_URL },
    });
    fireEvent.click(screen.getByRole("button", { name: "Analyze" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Using sample data only",
    );
    expect(screen.getByText(/title unavailable in prototype/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2200);
    });
    expect(screen.queryByText("Sample result · not a real analysis")).not.toBeInTheDocument();
  });

  it("renders the selected uncertain mock outcome with recovery actions", () => {
    renderAnalyze();
    vi.useFakeTimers();

    fireEvent.click(screen.getByRole("button", { name: "Uncertain key" }));
    fireEvent.change(screen.getByLabelText("YouTube link"), {
      target: { value: VALID_URL },
    });
    fireEvent.click(screen.getByRole("button", { name: "Analyze" }));
    act(() => {
      vi.advanceTimersByTime(2200);
    });

    expect(screen.getByText("The key is inconclusive")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit link" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Analyze another song" }),
    ).toBeInTheDocument();
  });
});

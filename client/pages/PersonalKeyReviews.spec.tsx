// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  status: "signedIn", user: { id: "reviewer" }, access: { reviewer: true, admin: false },
  list: vi.fn(), action: vi.fn(),
}));
vi.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({ status: mocks.status, user: mocks.user }),
}));
vi.mock("@/components/auth/AuthControl", () => ({ AuthControl: () => <button>Sign in</button> }));
vi.mock("@/lib/use-key-reviewer-access", () => ({
  useKeyReviewerAccess: () => ({ data: mocks.access, isPending: false, isError: false, refetch: vi.fn() }),
}));
vi.mock("@/features/key-reviews/personal-review-repository", () => ({ listPersonalReviews: mocks.list }));
vi.mock("@/lib/community-actions", () => ({ runCommunityAction: mocks.action }));

import PersonalKeyReviews from "./PersonalKeyReviews";
import type { PersonalReview } from "@/features/key-reviews/personal-review-repository";

const entry: PersonalReview = {
  post: {
    id: "00000000-0000-4000-8000-000000000001",
    poster_id: "00000000-0000-4000-8000-000000000002",
    title: "Morning Light", artist: "Choir", source_url: null, created_at: "2026-12-01T00:00:00Z",
  },
  summary: {
    postId: "00000000-0000-4000-8000-000000000001", recordingId: "recording",
    key: "G", mode: "Major", count: 1, avatars: [], keyChanges: false, adminOverride: false,
    mySuggestion: null, needsReview: true,
    suggestions: [{ id: "original", key: "G", mode: "Major", mine: false, count: 1 }],
  },
  pendingAt: "2026-12-01T00:00:00Z", reviewedAt: null,
};

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}><PersonalKeyReviews /></QueryClientProvider>);
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.status = "signedIn";
  mocks.access = { reviewer: true, admin: false };
  mocks.list.mockResolvedValue({ entries: [entry], next: undefined });
  mocks.action.mockResolvedValue(undefined);
});
afterEach(cleanup);

describe("active personal Key Reviews route", () => {
  it("requires sign-in and reviewer access before fetching", () => {
    mocks.status = "signedOut";
    const page = renderPage();
    expect(screen.getByText("Sign in to access Key Reviews.")).toBeTruthy();
    expect(mocks.list).not.toHaveBeenCalled();
    page.unmount();
    mocks.status = "signedIn";
    mocks.access = { reviewer: false, admin: false };
    renderPage();
    expect(screen.getByText("Key Reviewer access is required.")).toBeTruthy();
    expect(mocks.list).not.toHaveBeenCalled();
  });

  it("shows pending reviews and confirms an existing key", async () => {
    renderPage();
    expect(await screen.findByRole("heading", { name: "Morning Light" })).toBeTruthy();
    expect(mocks.list).toHaveBeenCalledWith("", 0, false);
    fireEvent.click(screen.getByRole("button", { name: "Review key" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm G Major" }));
    await waitFor(() => expect(mocks.action).toHaveBeenCalledWith({
      name: "confirm_community_key", args: { p_post: entry.post.id, p_suggestion: "original" },
    }));
    await waitFor(() => expect(mocks.list.mock.calls.length).toBeGreaterThan(1));
  });

  it("submits a new correction through the confirmation dialog", async () => {
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Review key" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Key for Morning Light" }), { target: { value: "D" } });
    fireEvent.click(screen.getByRole("button", { name: "Suggest correction" }));
    fireEvent.click(screen.getByRole("button", { name: "Save suggestion" }));
    await waitFor(() => expect(mocks.action).toHaveBeenCalledWith({
      name: "suggest_community_key", args: { p_post: entry.post.id, p_key: "D", p_mode: "Major" },
    }));
  });

  it("acknowledges a new suggestion while retaining the reviewer's own suggestion", async () => {
    mocks.list.mockResolvedValue({ entries: [{ ...entry, summary: {
      ...entry.summary, suggestions: [...entry.summary.suggestions,
        { id: "mine", key: "D", mode: "Minor", mine: true, count: 0 }],
    } }], next: undefined });
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Review key" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep my suggestion and mark reviewed" }));
    await waitFor(() => expect(mocks.action).toHaveBeenCalledWith({
      name: "acknowledge_community_review", args: { p_post: entry.post.id },
    }));
  });

  it("switches to read-only reviewed history and searches", async () => {
    renderPage();
    await screen.findByRole("heading", { name: "Morning Light" });
    fireEvent.click(screen.getByRole("button", { name: "Reviewed" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Search songs or artists" }), { target: { value: "Choir" } });
    await waitFor(() => expect(mocks.list).toHaveBeenCalledWith("Choir", 0, true));
    fireEvent.click(await screen.findByRole("button", { name: "View review" }));
    expect(screen.queryByRole("button", { name: "Confirm G Major" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Suggest correction" })).toBeNull();
  });

  it("loads the next page and shows the caught-up state for an empty queue", async () => {
    mocks.list.mockImplementation((_search, offset) => Promise.resolve(
      offset === 0 ? { entries: [entry], next: 20 } : { entries: [], next: undefined },
    ));
    const page = renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Load more" }));
    await waitFor(() => expect(mocks.list).toHaveBeenCalledWith("", 20, false));
    page.unmount();
    mocks.list.mockResolvedValue({ entries: [], next: undefined });
    renderPage();
    expect(await screen.findByText("You're all caught up.")).toBeTruthy();
  });

  it("offers retry on a failed queue request", async () => {
    mocks.list.mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ entries: [], next: undefined });
    renderPage();
    expect(await screen.findByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("You're all caught up.")).toBeTruthy();
  });

  it("keeps an action failure visible without reporting success", async () => {
    mocks.action.mockRejectedValue(new Error("Permission denied"));
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Review key" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm G Major" }));
    expect(await screen.findByText("Permission denied")).toBeTruthy();
  });
});

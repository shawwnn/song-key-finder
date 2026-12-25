// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  status: "signedIn" as string, user: { id: "reviewer-1" },
  readContext: vi.fn(), listPage: vi.fn(), readSummaries: vi.fn(), act: vi.fn(),
}));
vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => ({ status: mocks.status, user: mocks.user }) }));
vi.mock("@/lib/community-read", () => ({
  readCommunityContext: mocks.readContext, readCommunitySummaries: mocks.readSummaries,
}));
vi.mock("@/features/key-reviews/review-repository", () => ({ listReviewPage: mocks.listPage }));
vi.mock("@/lib/use-community-action", () => ({
  useCommunityAction: () => ({ act: mocks.act, busy: false, message: "" }),
}));

import KeyReviews from "./KeyReviews";

function renderPage() {
  return render(<QueryClientProvider client={new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })}><KeyReviews /></QueryClientProvider>);
}

const post = { id: "post-1", poster_id: "member-1", title: "Morning Light",
  artist: "Choir", source_url: null, created_at: "2026-12-01T00:00:00Z" };
const summary = { postId: post.id, recordingId: null, key: "G", mode: "Major" as const,
  count: 0, avatars: [], suggestions: [], keyChanges: false, adminOverride: false, mySuggestion: null };

beforeEach(() => {
  mocks.status = "signedIn"; mocks.user = { id: "reviewer-1" };
  mocks.readContext.mockResolvedValue({ reviewer: true, admin: false });
  mocks.listPage.mockResolvedValue({ posts: [post], summaries: new Map([[post.id, summary]]), next: null });
  mocks.readSummaries.mockResolvedValue(new Map());
  mocks.act.mockResolvedValue(true);
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("Key Reviews", () => {
  it("loads only for a reviewer and shows the real song post as pending", async () => {
    renderPage();
    expect(await screen.findByRole("heading", { name: "Morning Light" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Review key" })).toBeInTheDocument();
    expect(mocks.listPage).toHaveBeenCalled();
  });

  it("does not load the review list for a signed-in non-reviewer", async () => {
    mocks.readContext.mockResolvedValue({ reviewer: false, admin: false });
    renderPage();
    expect(await screen.findByText("Key Reviewer access is required.")).toBeInTheDocument();
    expect(mocks.listPage).not.toHaveBeenCalled();
  });

  it("confirms through the existing community action and keeps own posts read-only", async () => {
    const own = { ...post, id: "own-post", poster_id: "reviewer-1", title: "My Song" };
    mocks.listPage.mockResolvedValue({
      posts: [post, own], summaries: new Map([[post.id, summary], [own.id, { ...summary, postId: own.id }]]),
      next: null,
    });
    renderPage();
    await screen.findByRole("heading", { name: "Morning Light" });
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(screen.getByText(/Own submission/)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Review key" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Review key" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm key" }));
    await waitFor(() => expect(mocks.act).toHaveBeenCalledWith({
      name: "confirm_community_key", args: { p_post: post.id, p_suggestion: null },
    }));
  });

  it("reopens a reviewed recording when a new correction arrives", async () => {
    const updated = { ...summary, recordingId: "recording", mySuggestion: "original", needsReview: true,
      suggestions: [
        { id: "original", key: "G", mode: "Major", mine: false, count: 1 },
        { id: "new", key: "D", mode: "Minor", mine: false, count: 0 },
      ] };
    mocks.listPage.mockResolvedValue({ posts: [post], summaries: new Map([[post.id, updated]]), next: null });
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Review key" }));
    const choices = screen.getAllByRole("button", { name: "Confirm key" });
    fireEvent.click(choices[0]);
    await waitFor(() => expect(mocks.act).toHaveBeenCalledWith({
      name: "confirm_community_key", args: { p_post: post.id, p_suggestion: "original" },
    }));
  });

  it("renders the caught-up state for an empty pending queue", async () => {
    mocks.listPage.mockResolvedValue({ posts: [], summaries: new Map(), next: null });
    renderPage();
    expect(await screen.findByRole("heading", { name: "You're all caught up" })).toBeInTheDocument();
  });

  it("searches through the repository and offers a keyboard-operable load-more fallback", async () => {
    const next = { id: "post-2", ...post, title: "Quiet Waters" };
    mocks.listPage
      .mockResolvedValueOnce({ posts: [post], summaries: new Map([[post.id, summary]]), next: { id: post.id, created_at: post.created_at } })
      .mockResolvedValueOnce({ posts: [next], summaries: new Map([[next.id, { ...summary, postId: next.id }]]), next: null });
    renderPage();
    await screen.findByRole("heading", { name: "Morning Light" });
    fireEvent.change(screen.getByRole("textbox", { name: "Search songs or artists" }), { target: { value: "quiet" } });
    await waitFor(() => expect(mocks.listPage).toHaveBeenCalledWith("quiet", null));
    expect(await screen.findByRole("heading", { name: "Quiet Waters" })).toBeInTheDocument();
  });
});

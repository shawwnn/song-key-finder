// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ status: "signedIn", user: { id: "owner" }, list: vi.fn() }));
vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => ({ status: mocks.status, user: mocks.user }) }));
vi.mock("@/lib/use-key-reviewer-access", () => ({ useKeyReviewerAccess: () => ({ data: { reviewer: false, admin: false } }) }));
vi.mock("@/lib/song-post-list", () => ({ listSongView: mocks.list }));
vi.mock("@/components/saved-songs/CommunityKeyControl", () => ({ CommunityKeyControl: () => <span>Key verification</span> }));
vi.mock("@/components/saved-songs/SongPostRow", () => ({
  SongPostRow: ({ post, reviewCount }: { post: { title: string }; reviewCount?: number }) =>
    <article><h2>{post.title}</h2>
      {reviewCount !== undefined && <span>{reviewCount ? "Confirmed" : "Awaiting review"}</span>}
    </article>,
}));

import Songs from "./Songs";

const id = "00000000-0000-4000-8000-000000000001";
const entry = {
  post: { id, posterId: "owner", title: "Morning Light" },
  summary: { count: 0, recordingId: null }, lastUsedOn: null,
};

function page(mineOnly: boolean, url = "/songs") {
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={[url]}><Songs mineOnly={mineOnly} /></MemoryRouter>
  </QueryClientProvider>);
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.status = "signedIn";
  mocks.list.mockResolvedValue({ entries: [entry], next: undefined });
});
afterEach(cleanup);

describe("Songs and My Posts", () => {
  it("requests the confirmed view and the owner's view separately", async () => {
    const songs = page(false);
    expect(await screen.findByRole("heading", { name: "Morning Light" })).toBeTruthy();
    expect(mocks.list).toHaveBeenCalledWith(expect.objectContaining({ mine: false, offset: 0 }));
    songs.unmount();
    page(true);
    expect(await screen.findByText("Awaiting review")).toBeTruthy();
    expect(mocks.list).toHaveBeenCalledWith(expect.objectContaining({ mine: true, offset: 0 }));
  });

  it("does not fetch for a signed-out user", () => {
    mocks.status = "signedOut";
    page(true);
    expect(screen.getByText("Sign in to browse and share songs.")).toBeTruthy();
    expect(mocks.list).not.toHaveBeenCalled();
  });

  it("reports failure and offers retry", async () => {
    mocks.list.mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ entries: [], next: undefined });
    page(false);
    expect(await screen.findByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("No reviewed songs found.")).toBeTruthy();
  });

  it("requests search, sorting and later pages", async () => {
    mocks.list.mockImplementation(({ offset }) => Promise.resolve(
      offset ? { entries: [], next: undefined } : { entries: [entry], next: 20 },
    ));
    page(true);
    fireEvent.click(await screen.findByRole("button", { name: "Load more" }));
    await waitFor(() => expect(mocks.list).toHaveBeenCalledWith(expect.objectContaining({ offset: 20 })));
    fireEvent.change(screen.getByRole("combobox", { name: "Sort" }), { target: { value: "used" } });
    await waitFor(() => expect(mocks.list).toHaveBeenCalledWith(expect.objectContaining({ sort: "used", descending: true })));
    fireEvent.click(screen.getByRole("button", { name: "Reverse sort order" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Search title or artist" }), { target: { value: "Choir" } });
    await waitFor(() => expect(mocks.list).toHaveBeenCalledWith(expect.objectContaining({
      search: "Choir", sort: "used", descending: false,
    })));
  });

  it("opens an older linked post independently of the first page", async () => {
    mocks.list.mockImplementation(({ postId }) => Promise.resolve({
      entries: postId ? [entry] : [], next: undefined,
    }));
    page(true, `/my-posts?post=${id}`);
    expect(await screen.findByRole("heading", { name: "Morning Light" })).toBeTruthy();
    expect(mocks.list).toHaveBeenCalledWith(expect.objectContaining({ mine: true, postId: id }));
  });
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommunityKeyControl } from "./CommunityKeyControl";
import { runCommunityAction } from "@/lib/community-actions";
import type { CommunitySummary } from "@/lib/community-types";
import type { SongPost } from "@/lib/song-post";

vi.mock("@/lib/community-actions", () => ({ runCommunityAction: vi.fn().mockResolvedValue(undefined) }));
afterEach(cleanup);
const post = { id: "post", title: "Song", posterId: "owner" } as SongPost;
const summary: CommunitySummary = {
  postId: "post", recordingId: "recording", key: "G", mode: "Major", count: 5,
  avatars: Array.from({ length: 5 }, (_, index) => ({ name: null, photo: null, initial: String(index) })),
  suggestions: [], keyChanges: false, adminOverride: false, mySuggestion: null,
};

describe("inline community verification", () => {
  it("shows overflow and submits a correction only after confirmation", async () => {
    render(<QueryClientProvider client={new QueryClient()}>
      <CommunityKeyControl post={post} posts={[post]} owner={false} summary={summary}
        context={{ reviewer: false, admin: false }} />
    </QueryClientProvider>);
    expect(screen.getByText("+2")).toBeTruthy();
    fireEvent.change(screen.getByRole("combobox", { name: "Key for Song" }), { target: { value: "D" } });
    fireEvent.click(screen.getByRole("button", { name: "Suggest correction" }));
    expect(screen.getByText(/Current key G Major/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Save suggestion" }));
    await waitFor(() => expect(runCommunityAction).toHaveBeenCalledWith({
      name: "suggest_community_key", args: { p_post: "post", p_key: "D", p_mode: "Major" },
    }));
  });
});

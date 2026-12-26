// @vitest-environment jsdom
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { CommunitySummary } from "@/lib/community-types";
import { CommunityReviewChoices } from "./CommunityReviewChoices";

const summary: CommunitySummary = {
  postId: "post", recordingId: "recording", key: "G", mode: "Major", count: 0,
  avatars: [], keyChanges: false, adminOverride: false, mySuggestion: null,
  suggestions: [{ id: "suggestion", key: "D", mode: "Minor", mine: true, count: 0 }],
};

describe("community review choices", () => {
  it("prevents reviewers confirming their own suggestion", () => {
    render(<CommunityReviewChoices postId="post" summary={summary}
      context={{ reviewer: true, admin: false }} act={vi.fn()} busy={false} />);
    expect(screen.queryByRole("button", { name: "Confirm G Major" })).toBeNull();
    expect(screen.getByText(/Your suggestion/)).toBeTruthy();
  });

  it("lets a reviewer confirm an unlinked original", () => {
    const act = vi.fn();
    render(<CommunityReviewChoices postId="post" summary={{ ...summary, recordingId: null, suggestions: [] }}
      context={{ reviewer: true, admin: false }} act={act} busy={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Confirm G Major" }));
    expect(act).toHaveBeenCalledWith({
      name: "confirm_community_key", args: { p_post: "post", p_suggestion: null },
    });
  });
});

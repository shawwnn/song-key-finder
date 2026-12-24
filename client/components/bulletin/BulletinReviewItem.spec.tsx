// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { BulletinEntry } from "@shared/bulletin";
import { BulletinReviewItem } from "./BulletinReviewItem";

const entry: BulletinEntry = {
  id: "setlists-1", feature: "setlists", kind: "new", title: "Setlists",
  description: "Plan services.", status: "draft", published_at: null,
};

afterEach(cleanup);

describe("bulletin review", () => {
  it("approves and rejects drafts", () => {
    const update = vi.fn(async () => true);
    render(<BulletinReviewItem entry={entry} busy={false} onUpdate={update} />);
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(update).toHaveBeenCalledWith(entry.id, { status: "published" });
    expect(update).toHaveBeenCalledWith(entry.id, { status: "rejected" });
  });

  it("edits wording before publication", () => {
    const update = vi.fn(async () => true);
    render(<BulletinReviewItem entry={entry} busy={false} onUpdate={update} />);
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Weekly setlists" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(update).toHaveBeenCalledWith(entry.id, { title: "Weekly setlists", description: entry.description });
  });
});

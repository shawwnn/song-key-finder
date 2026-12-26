// @vitest-environment jsdom
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CommunityKeyPicker, keyDraft } from "./CommunityKeyPicker";

describe("community key picker", () => {
  it("preserves minor mode and normalizes enharmonic spellings", () => {
    expect(keyDraft("Db", "Minor")).toEqual({ key: "C#", minor: true });
  });

  it("reports note changes without changing the mode", () => {
    const change = vi.fn();
    render(<CommunityKeyPicker value={{ key: "G", minor: true }} onChange={change} title="Song" />);
    expect((screen.getByRole("combobox", { name: "Mode for Song" }) as HTMLSelectElement).value).toBe("Minor");
    fireEvent.change(screen.getByRole("combobox", { name: "Key for Song" }), { target: { value: "D" } });
    expect(change).toHaveBeenCalledWith({ key: "D", minor: true });
    fireEvent.change(screen.getByRole("combobox", { name: "Mode for Song" }), { target: { value: "Major" } });
    expect(change).toHaveBeenCalledWith({ key: "G", minor: false });
  });
});

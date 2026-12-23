// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SongSmartFill } from "./SongSmartFill";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const props = {
  url: "https://youtu.be/dQw4w9WgXcQ", title: "My Song", artist: "My Artist", onApply: vi.fn(),
};

it("requires consent before replacing draft values", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true, json: async () => ({ title: "amazing grace", author_name: "Channel" }),
  }));
  render(<SongSmartFill {...props} />);
  fireEvent.click(screen.getByRole("button", { name: "Smart Fill" }));
  expect(await screen.findByText(/YouTube title · amazing grace/)).toBeTruthy();
  expect(screen.getByText(/YouTube author or channel · Channel/)).toBeTruthy();
  expect(props.onApply).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Keep current details" }));
  expect(props.onApply).not.toHaveBeenCalled();
});

it("applies only the accepted suggestion", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true, json: async () => ({ title: "Amazing Grace", author_name: "Channel" }),
  }));
  render(<SongSmartFill {...props} />);
  fireEvent.click(screen.getByRole("button", { name: "Smart Fill" }));
  fireEvent.click(await screen.findByRole("button", { name: "Use suggestion" }));
  expect(props.onApply).toHaveBeenCalledWith("Amazing Grace", "Channel");
});

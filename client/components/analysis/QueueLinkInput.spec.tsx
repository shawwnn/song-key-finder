// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { QueueLinkInput } from "./QueueLinkInput";

afterEach(cleanup);

it("starts with the familiar link field and offers a batch input", () => {
  const onChange = vi.fn();
  const { rerender } = render(<QueueLinkInput value="" onChange={onChange} disabled={false} />);
  const link = screen.getByLabelText("YouTube link");
  fireEvent.change(link, { target: { value: "https://youtu.be/abcdefghijk" } });
  expect(onChange).toHaveBeenCalledWith("https://youtu.be/abcdefghijk");
  rerender(<QueueLinkInput value="https://youtu.be/abcdefghijk" onChange={onChange} disabled={false} />);
  fireEvent.click(screen.getByRole("button", { name: "Add multiple links" }));
  expect((screen.getByLabelText("YouTube video links, one per line") as HTMLTextAreaElement).value)
    .toBe("https://youtu.be/abcdefghijk");
});

it("keeps multiple links safe when switching modes", () => {
  const onChange = vi.fn();
  const { rerender } = render(<QueueLinkInput value="" onChange={onChange} disabled={false} />);
  fireEvent.click(screen.getByRole("button", { name: "Add multiple links" }));
  rerender(<QueueLinkInput value={"first\nsecond"} onChange={onChange} disabled={false} />);
  expect((screen.getByRole("button", { name: "Use a single link" }) as HTMLButtonElement).disabled).toBe(true);
});

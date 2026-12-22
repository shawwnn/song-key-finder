// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { SongVideoThumbnail } from "./SongVideoThumbnail";

afterEach(cleanup);

it("links a wide mobile thumbnail to the validated video", () => {
  const { container } = render(
    <SongVideoThumbnail
      title="Amazing Grace"
      url="https://youtu.be/abcdefghijk"
    />,
  );
  const link = screen.getByRole("link", {
    name: "Open YouTube video for Amazing Grace",
  });
  expect(link.getAttribute("href")).toBe(
    "https://www.youtube.com/watch?v=abcdefghijk",
  );
  expect(link.className).toContain("aspect-video w-full");
  expect(link.className).toContain("sm:w-40");
  const image = container.querySelector("img")!;
  expect(image.getAttribute("src")).toContain("i.ytimg.com/vi/abcdefghijk/");
  fireEvent.error(image);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByRole("link", { name: /Open YouTube video/ })).toBeTruthy();
});

it("does not request images or create links for unsafe URLs", () => {
  const { container } = render(
    <SongVideoThumbnail url="https://evil.test/watch?v=abcdefghijk" />,
  );
  expect(container.querySelector("img")).toBeNull();
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.getByText("No video recorded")).toBeTruthy();
});

// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { SongTitlePreview } from "./SongTitlePreview";

afterEach(cleanup);

function Preview() {
  const [keep, setKeep] = useState(false);
  return <SongTitlePreview title="the light of life" keepSpelling={keep} onKeepSpelling={setKeep} />;
}

it("shows the formatted title and lets the editor keep the original spelling", () => {
  render(<Preview />);
  expect(screen.getByText("The Light of Life")).toBeTruthy();
  fireEvent.click(screen.getByRole("checkbox", { name: "Keep my spelling" }));
  expect(screen.getByText("the light of life")).toBeTruthy();
});

it("shows the stored spelling when an existing title is unchanged", () => {
  render(<SongTitlePreview title="AMAZING GRACE" keepSpelling={false} unchanged onKeepSpelling={() => {}} />);
  expect(screen.getByText("AMAZING GRACE")).toBeTruthy();
});

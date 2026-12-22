// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ status: "signedIn", isAdmin: false }));
vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => auth }));
vi.mock("@/components/auth/AuthControl", () => ({
  AuthControl: () => <button>Sign in</button>,
}));
vi.mock("@/components/song-bulletin/SongOpenBulletin", () => ({
  SongOpenBulletin: () => <p>Protected list</p>,
}));
vi.mock("@/components/song-bulletin/SongAuditHistory", () => ({
  SongAuditHistory: () => <p>Protected history</p>,
}));
import AdminSongBulletin from "./AdminSongBulletin";

afterEach(() => {
  cleanup();
  auth.status = "signedIn";
  auth.isAdmin = false;
});

it("hides protected content from non-admins", () => {
  render(
    <MemoryRouter>
      <AdminSongBulletin />
    </MemoryRouter>,
  );
  expect(screen.getByText("Admin access required.")).toBeInTheDocument();
  expect(screen.queryByText("Protected list")).not.toBeInTheDocument();
});

it("shows the bulletin to admins", () => {
  auth.isAdmin = true;
  render(
    <MemoryRouter>
      <AdminSongBulletin />
    </MemoryRouter>,
  );
  expect(screen.getByText("Protected list")).toBeInTheDocument();
});

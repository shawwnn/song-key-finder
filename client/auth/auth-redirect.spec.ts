import { describe, expect, it } from "vitest";

import { buildAuthRedirectUrl } from "./auth-redirect";

describe("buildAuthRedirectUrl", () => {
  it("uses the configured production origin while preserving the internal route", () => {
    expect(
      buildAuthRedirectUrl(
        "/analyze?source=save#result",
        "http://localhost:8080",
        "https://song-key-finder-ui.onrender.com",
      ),
    ).toBe("https://song-key-finder-ui.onrender.com/analyze?source=save#result");
  });

  it("falls back to the current origin when no override is configured", () => {
    expect(buildAuthRedirectUrl("/saved-songs", "http://localhost:8080", "")).toBe(
      "http://localhost:8080/saved-songs",
    );
  });

  it("does not carry an external return URL into the configured origin", () => {
    expect(
      buildAuthRedirectUrl(
        "https://attacker.example/callback",
        "http://localhost:8080",
        "https://song-key-finder-ui.onrender.com",
      ),
    ).toBe("https://song-key-finder-ui.onrender.com/");
  });
});

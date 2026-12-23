import { expect, it } from "vitest";
import { providerFailureCode } from "./magic-chords-failure";

it("recognizes explicit video reasons without interpreting arbitrary messages", () => {
  expect(providerFailureCode(403, { error: { code: "VIDEO_PRIVATE" } })).toBe("VIDEO_PRIVATE");
  expect(providerFailureCode(400, { message: "secret private token" })).toBe("UNSUPPORTED_SOURCE");
  expect(providerFailureCode(503, { message: "secret" })).toBe("PROVIDER_UNAVAILABLE");
  expect(providerFailureCode(400, { code: "__proto__" })).toBe("UNSUPPORTED_SOURCE");
});

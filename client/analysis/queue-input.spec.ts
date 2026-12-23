import { describe, expect, it } from "vitest";
import { parseQueueInput } from "./queue-input";

describe("queue input", () => {
  it("accepts separate links and trims whitespace", () => {
    expect(parseQueueInput(" https://youtu.be/dQw4w9WgXcQ\nhttps://youtu.be/abcdefghijk ").urls).toHaveLength(2);
  });
  it("rejects duplicate videos in different URL forms", () => {
    expect(parseQueueInput("https://youtu.be/dQw4w9WgXcQ\nhttps://www.youtube.com/watch?v=dQw4w9WgXcQ").error)
      .toMatch(/duplicate/i);
  });
  it("rejects invalid and empty input", () => {
    expect(parseQueueInput("https://example.com").error).toBeTruthy();
    expect(parseQueueInput("").error).toBeTruthy();
  });
});

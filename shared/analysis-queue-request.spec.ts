import { describe, expect, it } from "vitest";
import { queueRequestSchema, queueVideoId } from "./analysis-queue-request";

describe("queue video validation", () => {
  it.each([
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10",
    "https://youtu.be/dQw4w9WgXcQ",
    "https://www.youtube.com/shorts/dQw4w9WgXcQ",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
  ])("accepts %s", (url) => {
    expect(queueVideoId(url)).toBe("dQw4w9WgXcQ");
    expect(queueRequestSchema.safeParse({ url }).success).toBe(true);
  });
  it.each([
    "http://youtu.be/dQw4w9WgXcQ",
    "https://youtube.com.example/watch?v=dQw4w9WgXcQ",
    "https://user@youtu.be/dQw4w9WgXcQ",
    "https://youtu.be/short",
  ])("rejects %s", (url) => {
    expect(queueRequestSchema.safeParse({ url }).success).toBe(false);
  });
});

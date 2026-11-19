import { describe, expect, it } from "vitest";
import type { Request, Response } from "express";
import type { AnalysisProvider } from "../providers/types";
import { createAnalyzeHandlers } from "./analyze";

async function invoke(handler: (req: Request, res: Response, next: () => void) => unknown, req: Partial<Request>) {
  let body: unknown;
  let statusCode = 200;
  const response = {
    status(code: number) {
      statusCode = code;
      return response;
    },
    json(value: unknown) {
      body = value;
      return response;
    },
  } as unknown as Response;
  await handler(req as Request, response, () => undefined);
  return { statusCode, body: body as Record<string, any> };
}

describe("mocked analysis API", () => {
  it("returns processing, then a completed result without exposing provider IDs", async () => {
    const handlers = createAnalyzeHandlers(new (await import("../providers/mock")).MockAnalysisProvider());
    const submit = await invoke(handlers.submit, { body: { url: "https://www.youtube.com/watch?v=abc123" } });
    expect(submit.statusCode).toBe(202);
    expect(submit.body.status).toBe("processing");
    expect(submit.body.analysisToken).toBeTruthy();
    expect(JSON.stringify(submit.body)).not.toContain("providerJobId");

    const first = await invoke(handlers.status, { params: { token: submit.body.analysisToken } });
    expect(first.body.status).toBe("processing");
    const second = await invoke(handlers.status, { params: { token: submit.body.analysisToken } });
    expect(second.body.status).toBe("complete");
    expect(second.body.key).toEqual({ tonic: "F", mode: "Minor", confidence: 0.78 });
  });

  it("rejects non-YouTube URLs", async () => {
    const handlers = createAnalyzeHandlers(new (await import("../providers/mock")).MockAnalysisProvider());
    const response = await invoke(handlers.submit, { body: { url: "https://example.com/song.mp3" } });
    expect(response.statusCode).toBe(400);
    expect(response.body.error.code).toBe("INVALID_SOURCE");
  });

  it.each([
    "http://www.youtube.com/watch?v=abc123",
    "https://www.youtube.com/channel/abc123",
    "https://www.youtube.com.evil.example/watch?v=abc123",
    "https://youtu.be/",
  ])("rejects unsupported or unsafe URL: %s", async (url) => {
    const handlers = createAnalyzeHandlers(new (await import("../providers/mock")).MockAnalysisProvider());
    const response = await invoke(handlers.submit, { body: { url } });
    expect(response.statusCode).toBe(400);
    expect(response.body.error.code).toBe("INVALID_SOURCE");
  });

  it("maps provider failures to a stable response", async () => {
    const handlers = createAnalyzeHandlers(new (await import("../providers/mock")).MockAnalysisProvider());
    const submit = await invoke(handlers.submit, { body: { url: "https://youtu.be/mock-error" } });
    const response = await invoke(handlers.status, { params: { token: submit.body.analysisToken } });
    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("failed");
    expect(response.body.error.code).toBe("PROVIDER_UNAVAILABLE");
  });
});

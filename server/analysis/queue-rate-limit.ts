import type { RequestHandler } from "express";

export function createQueueRateLimit(): RequestHandler {
  const windows = new Map<string, { count: number; until: number }>();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip ?? req.socket.remoteAddress ?? "unknown";
    let window = windows.get(key);
    if (!window || window.until <= now) {
      if (windows.size >= 5_000) {
        for (const [address, value] of windows) {
          if (value.until <= now) windows.delete(address);
        }
      }
      if (!window && windows.size >= 5_000) {
        res.status(429).json({ error: { code: "RATE_LIMITED", message: "Please try again later." } });
        return;
      }
      window = { count: 0, until: now + 60_000 };
      windows.set(key, window);
    }
    if (++window.count > 30) {
      res.setHeader("Retry-After", String(Math.ceil((window.until - now) / 1000)));
      res.status(429).json({ error: { code: "RATE_LIMITED", message: "Please try again later." } });
      return;
    }
    next();
  };
}

import { config as loadEnv } from "dotenv";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { createAnalyzeHandlers } from "./routes/analyze";
import { MockAnalysisProvider } from "./providers/mock";
import { MagicChordsProvider } from "./providers/magic-chords";
import { handleAuthAccess } from "./routes/auth-access";

// Local development keeps browser-safe and server-only values in .env.local.
// Production hosting supplies environment variables directly; dotenv never overrides them.
loadEnv({ path: ".env.local" });
loadEnv();

export function createServer(options: { analysisProvider?: import("./providers/types").AnalysisProvider } = {}) {
  const app = express();
  const defaultProvider = process.env.ANALYSIS_PROVIDER === "mock" ? new MockAnalysisProvider() : new MagicChordsProvider();
  const analyze = createAnalyzeHandlers(options.analysisProvider ?? defaultProvider);

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);
  app.get("/api/auth/access", handleAuthAccess);
  app.post("/api/analyze", analyze.submit);
  app.get("/api/analyze/:token", analyze.status);
  app.post("/api/analyze/:token/cancel", analyze.cancel);

  return app;
}

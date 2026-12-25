import { config as loadEnv } from "dotenv";
import express from "express";
import cors from "cors";
import type { CorsOptions } from "cors";
import { handleDemo } from "./routes/demo";
import { createAnalyzeHandlers } from "./routes/analyze";
import { MockAnalysisProvider } from "./providers/mock";
import { MagicChordsProvider } from "./providers/magic-chords";
import { createQueueRuntime } from "./analysis/queue-runtime";
import { handleAuthAccess } from "./routes/auth-access";
import { createBulletinIngest } from "./bulletin/ingest";
import { readSongTool } from "./routes/song-tool-read";
import { writeSongTool } from "./routes/song-tool-write";
import {
  currentSetlist,
  createServiceSetlist,
  editSetlist,
  getSetlist,
  listSetlists,
  setlistHistory,
  serviceNeighbors,
} from "./routes/setlists";

// Local development keeps browser-safe and server-only values in .env.local.
// Production hosting supplies environment variables directly; dotenv never overrides them.
loadEnv({ path: ".env.local" });
loadEnv();

function corsOptions(): CorsOptions {
  const allowedOrigins = new Set(
    (process.env.CORS_ORIGINS ?? "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  );

  if (allowedOrigins.size === 0) return { origin: false };

  return {
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.has(origin));
    },
  };
}

export function createServer(
  options: {
    analysisProvider?: import("./providers/types").AnalysisProvider;
  } = {},
) {
  const app = express();
  const defaultProvider =
    process.env.ANALYSIS_PROVIDER === "mock"
      ? new MockAnalysisProvider()
      : new MagicChordsProvider();
  const provider = options.analysisProvider ?? defaultProvider;
  const analyze = createAnalyzeHandlers(provider);

  // Middleware
  app.use(cors(corsOptions()));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);
  app.get("/api/auth/access", handleAuthAccess);
  app.post("/api/bulletin/ingest", createBulletinIngest());
  app.get("/api/setlists", listSetlists);
  app.post("/api/setlists/current", currentSetlist);
  app.post("/api/setlists/services", createServiceSetlist);
  app.get("/api/setlists/history", setlistHistory);
  app.get("/api/setlists/:id/neighbors", serviceNeighbors);
  app.get("/api/setlists/:id", getSetlist);
  app.post("/api/setlists/:id/edit", editSetlist);
  app.post("/api/setlists/:id/song-tools/read", readSongTool);
  app.post("/api/setlists/:id/song-tools/write", writeSongTool);
  app.post("/api/analyze", analyze.submit);
  app.get("/api/analyze/:token", analyze.status);
  app.post("/api/analyze/:token/cancel", analyze.cancel);

  app.get("/api/analysis-queue/config", (_req, res) => {
    res.json({ enabled: process.env.ANALYSIS_QUEUE_ENABLED === "true" });
  });
  if (process.env.ANALYSIS_QUEUE_ENABLED === "true") {
    const queue = createQueueRuntime(provider);
    app.post("/api/analysis-queue", queue.rateLimit, queue.submit);
    app.get("/api/analysis-queue", queue.list);
    app.post("/api/analysis-queue/transfer", queue.rateLimit, queue.transfer);
    app.get("/api/analysis-queue/setlist/:item", queue.setlist);
    app.post("/api/analysis-queue/setlist/:item", queue.rateLimit, queue.setlist);
    app.post("/api/analysis-queue/setlist/:item/apply", queue.rateLimit, queue.applyComparison);
    app.locals.analysisQueueProcessor = queue.processor;
    queue.processor.start();
  }

  return app;
}

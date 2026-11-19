import type { RequestHandler } from "express";
import { z } from "zod";

import type { AnalysisResponse } from "@shared/api";
import { AnalysisTokenStore } from "../analysis/token-store";
import { MagicChordsError } from "../providers/magic-chords";
import type { AnalysisProvider } from "../providers/types";

const requestSchema = z.object({ url: z.string().url().max(2048) });
const youtubeHostnames = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"]);

function isSupportedYoutubeUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !youtubeHostnames.has(url.hostname.toLowerCase())) return false;
    if (url.hostname.toLowerCase() === "youtu.be") return /^\/[A-Za-z0-9_-]{6,}$/.test(url.pathname);
    if (url.pathname === "/watch") return Boolean(url.searchParams.get("v"));
    return /^\/(shorts|embed)\/[A-Za-z0-9_-]{6,}$/.test(url.pathname);
  } catch {
    return false;
  }
}

function sendError(res: Parameters<RequestHandler>[1], status: number, code: string, message: string) {
  const body: AnalysisResponse = { status: "failed", analysisToken: "", error: { code, message } };
  res.status(status).json(body);
}

function sendProviderError(res: Parameters<RequestHandler>[1], error: unknown) {
  if (error instanceof MagicChordsError) {
    const status = error.status === 429 ? 429 : error.status >= 400 && error.status < 500 ? 400 : 503;
    return sendError(res, status, error.code, error.message);
  }
  return sendError(res, 503, "PROVIDER_UNAVAILABLE", "The analysis service is unavailable.");
}

export function createAnalyzeHandlers(provider: AnalysisProvider, tokens = new AnalysisTokenStore()) {
  const submit: RequestHandler = async (req, res) => {
    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success || !isSupportedYoutubeUrl(parsed.data.url)) {
      return sendError(res, 400, "INVALID_SOURCE", "Enter a valid YouTube video URL.");
    }

    try {
      const job = await provider.submitUrl(parsed.data.url);
      const response: AnalysisResponse = { status: "processing", analysisToken: tokens.issue(job.providerJobId) };
      return res.status(202).json(response);
    } catch (error) {
      return sendProviderError(res, error);
    }
  };

  const status: RequestHandler = async (req, res) => {
    const token = typeof req.params.token === "string" ? req.params.token : "";
    const providerJobId = tokens.resolve(token);
    if (!providerJobId) return sendError(res, 404, "ANALYSIS_EXPIRED", "The analysis is no longer available.");

    try {
      const result = await provider.getStatus(providerJobId);
      if (result.status === "failed") {
        const response: AnalysisResponse = { status: "failed", analysisToken: token, error: result.error };
        return res.status(200).json(response);
      }
      if (result.status === "processing") {
        const response: AnalysisResponse = { status: "processing", analysisToken: token };
        return res.status(200).json(response);
      }
      const completed = await provider.getResult(providerJobId);
      const response: AnalysisResponse = { status: "complete", analysisToken: token, key: completed.key, alternatives: completed.alternatives };
      return res.status(200).json(response);
    } catch (error) {
      return sendProviderError(res, error);
    }
  };

  return { submit, status };
}

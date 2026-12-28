import type { RequestHandler } from "express";
import { z } from "zod";

import type { AnalysisResponse } from "@shared/api";
import { AnalysisTokenStore } from "../analysis/token-store";
import { MagicChordsError } from "../providers/magic-chords";
import type { AnalysisProvider } from "../providers/types";
import { verifyRequestUser, type UserVerification } from "../auth/verify-user";

const requestSchema = z.object({ url: z.string().url().max(2048) });
const youtubeHostnames = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);

function isSupportedYoutubeUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !youtubeHostnames.has(url.hostname.toLowerCase())
    )
      return false;
    if (url.hostname.toLowerCase() === "youtu.be")
      return /^\/[A-Za-z0-9_-]{6,}$/.test(url.pathname);
    if (url.pathname === "/watch") return Boolean(url.searchParams.get("v"));
    return /^\/(shorts|embed)\/[A-Za-z0-9_-]{6,}$/.test(url.pathname);
  } catch {
    return false;
  }
}

function sendError(
  res: Parameters<RequestHandler>[1],
  status: number,
  code: string,
  message: string,
) {
  const body: AnalysisResponse = {
    status: "failed",
    analysisToken: "",
    error: { code, message },
  };
  res.status(status).json(body);
}

function sendProviderError(res: Parameters<RequestHandler>[1], error: unknown) {
  if (error instanceof MagicChordsError) {
    const status =
      error.status === 429
        ? 429
        : error.status >= 400 && error.status < 500
          ? 400
          : 503;
    return sendError(res, status, error.code, error.message);
  }
  return sendError(
    res,
    503,
    "PROVIDER_UNAVAILABLE",
    "The analysis service is unavailable.",
  );
}

function authError(res: Parameters<RequestHandler>[1], auth: UserVerification) {
  if (auth.status === "unavailable") {
    return sendError(res, 503, "AUTH_UNAVAILABLE", "Sign-in verification is temporarily unavailable. Please retry.");
  }
  if (auth.status === "forbidden") {
    return sendError(res, 403, "AUTH_FORBIDDEN", "This account does not have access.");
  }
  return sendError(
    res,
    401,
    "AUTH_UNAUTHORIZED",
    "Sign in again to continue this analysis.",
  );
}

function ownerMatches(
  auth: UserVerification,
  ownerUserId: string | null,
): boolean {
  return (
    ownerUserId === null ||
    (auth.status === "authenticated" && auth.user.id === ownerUserId)
  );
}

export function createAnalyzeHandlers(
  provider: AnalysisProvider,
  tokens = new AnalysisTokenStore(),
  verifyUser = verifyRequestUser,
) {
  const submit: RequestHandler = async (req, res) => {
    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success || !isSupportedYoutubeUrl(parsed.data.url)) {
      return sendError(
        res,
        400,
        "INVALID_SOURCE",
        "Enter a valid YouTube video URL.",
      );
    }

    const auth = await verifyUser(req);
    if (auth.status !== "anonymous" && auth.status !== "authenticated") return authError(res, auth);
    const ownerUserId = auth.status === "authenticated" ? auth.user.id : null;
    if (ownerUserId && !tokens.reserveUser(ownerUserId)) {
      return sendError(
        res,
        429,
        "ANALYSIS_LIMIT_REACHED",
        "One analysis is already in progress.",
      );
    }

    try {
      const job = await provider.submitUrl(parsed.data.url);
      const startedAt = Date.now();
      const response: AnalysisResponse = {
        status: "processing",
        analysisToken: tokens.issue(job.providerJobId, startedAt, ownerUserId),
        startedAt,
      };
      return res.status(202).json(response);
    } catch (error) {
      if (ownerUserId) tokens.releaseUser(ownerUserId);
      return sendProviderError(res, error);
    }
  };

  const status: RequestHandler = async (req, res) => {
    const token = typeof req.params.token === "string" ? req.params.token : "";
    const record = tokens.get(token);
    if (!record)
      return sendError(
        res,
        404,
        "ANALYSIS_EXPIRED",
        "The analysis is no longer available.",
      );
    const auth = await verifyUser(req);
    if (auth.status !== "anonymous" && auth.status !== "authenticated") return authError(res, auth);
    if (!ownerMatches(auth, record.ownerUserId)) {
      return sendError(
        res,
        403,
        "AUTH_FORBIDDEN",
        "This analysis is not available to this account.",
      );
    }

    try {
      const result = await provider.getStatus(record.providerJobId);
      if (result.status === "failed") {
        tokens.complete(token);
        const response: AnalysisResponse = {
          status: "failed",
          analysisToken: token,
          error: result.error,
        };
        return res.status(200).json(response);
      }
      if (result.status === "processing") {
        const response: AnalysisResponse = {
          status: "processing",
          analysisToken: token,
        };
        return res.status(200).json(response);
      }
      const completed = await provider.getResult(record.providerJobId);
      tokens.complete(token);
      const response: AnalysisResponse = {
        status: "complete",
        analysisToken: token,
        key: completed.key,
        alternatives: completed.alternatives,
      };
      return res.status(200).json(response);
    } catch (error) {
      return sendProviderError(res, error);
    }
  };

  const cancel: RequestHandler = async (req, res) => {
    const token = typeof req.params.token === "string" ? req.params.token : "";
    const record = tokens.get(token);
    if (!record)
      return sendError(
        res,
        404,
        "ANALYSIS_EXPIRED",
        "The analysis is no longer available.",
      );
    const auth = await verifyUser(req);
    if (auth.status !== "anonymous" && auth.status !== "authenticated") return authError(res, auth);
    if (!ownerMatches(auth, record.ownerUserId)) {
      return sendError(
        res,
        403,
        "AUTH_FORBIDDEN",
        "This analysis is not available to this account.",
      );
    }
    if (!tokens.cancel(token)) {
      return sendError(
        res,
        404,
        "ANALYSIS_EXPIRED",
        "The analysis is no longer available.",
      );
    }
    return res.status(200).json({ cancelled: true });
  };

  return { submit, status, cancel };
}

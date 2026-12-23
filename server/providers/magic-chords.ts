import type { AnalysisKey, AnalysisCandidate } from "@shared/api";
import type { AnalysisProvider, ProviderJob, ProviderResult, ProviderStatusResult } from "./types";

const API_BASE = process.env.MAGIC_CHORDS_API_BASE ?? "https://magic-chords.dev/api/v1";

type Json = Record<string, unknown>;

export class MagicChordsError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
  }
}

export class MagicChordsProvider implements AnalysisProvider {
  private async request(path: string, init?: RequestInit): Promise<{ response: Response; body: Json }> {
    const response = await fetch(`${API_BASE}${path}`, {
      signal: AbortSignal.timeout(20_000),
      ...init,
      headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
    });
    const body = (await response.json().catch(() => ({}))) as Json;
    return { response, body };
  }

  async submitUrl(url: string): Promise<ProviderJob> {
    const { response, body } = await this.request("/analyze/url", {
      method: "POST",
      body: JSON.stringify({ url }),
    });
    if (!response.ok || typeof body.job_id !== "string") {
      throw providerError(response.status, body, response.headers.get("retry-after"));
    }
    return { providerJobId: body.job_id };
  }

  async getStatus(providerJobId: string): Promise<ProviderStatusResult> {
    const { response, body } = await this.request(`/jobs/${encodeURIComponent(providerJobId)}`);
    if (response.status === 404 || response.status === 410) return { status: "failed", error: { code: "ANALYSIS_EXPIRED", message: "The analysis is no longer available." } };
    if (response.status === 429) {
      return {
        status: "failed",
        error: {
          code: "RATE_LIMITED",
          message: "The analysis provider is rate-limited. Please try again shortly.",
          retryAfterSeconds: retryDelay(response.headers.get("retry-after")),
        },
      };
    }
    if (!response.ok) throw providerError(response.status, body, response.headers.get("retry-after"));
    const status = String(body.status ?? body.state ?? "processing").toLowerCase();
    if (["failed", "error"].includes(status)) return { status: "failed", error: { code: "PROVIDER_ANALYSIS_FAILED", message: "Magic Chords could not analyze this video." } };
    return { status: ["complete", "completed", "done"].includes(status) ? "complete" : "processing" };
  }

  async getResult(providerJobId: string): Promise<ProviderResult> {
    const { response, body } = await this.request(`/jobs/${encodeURIComponent(providerJobId)}/result`);
    if (!response.ok) throw providerError(response.status, body, response.headers.get("retry-after"));
    return mapResult(body);
  }
}

function mapResult(body: Json): ProviderResult {
  const source = firstObject(body.result, body.analysis, body.data, asObject(body.job)?.result, body);
  const rawKey = source.key ?? source.detected_key ?? source.detectedKey ?? source.key_signature ?? source.keySignature ?? source.song_key ?? source.songKey ?? source.key_name ?? source.keyName;
  const keyObject = asObject(rawKey);
  const keyText = typeof rawKey === "string" ? rawKey : String(keyObject?.name ?? keyObject?.key ?? keyObject?.label ?? "");
  const match = keyText.match(/^([A-G](?:#|b)?)[ -]?(major|minor|maj|min)$/i);
  const tonicMatch = keyText.match(/^([A-G](?:#|b)?)$/i);
  const tonic = String(keyObject?.tonic ?? keyObject?.root ?? keyObject?.note ?? source.tonic ?? source.root ?? match?.[1] ?? tonicMatch?.[1] ?? "");
  const rawMode = String(keyObject?.mode ?? keyObject?.scale ?? keyObject?.type ?? source.mode ?? source.scale ?? source.key_mode ?? source.keyMode ?? match?.[2] ?? "").toLowerCase();
  if (!tonic || !["major", "minor", "maj", "min"].includes(rawMode)) {
    const discovered = discoverKey(body);
    if (!discovered) throw new MagicChordsError(502, "INVALID_PROVIDER_RESULT", "Magic Chords finished but returned no usable musical key.");
    return { key: discovered.key, alternatives: discovered.alternatives };
  }
  const key: AnalysisKey = { tonic, mode: rawMode.startsWith("min") ? "Minor" : "Major", confidence: numberValue(keyObject?.confidence ?? source.confidence ?? source.key_confidence ?? source.keyConfidence) };
  const rawAlternatives = source.alternatives ?? source.candidates ?? keyObject?.alternatives ?? keyObject?.candidates;
  const alternatives = Array.isArray(rawAlternatives) ? rawAlternatives.map((candidate) => mapCandidate(candidate)).filter(Boolean) as AnalysisCandidate[] : undefined;
  return { key, alternatives };
}

function discoverKey(value: unknown, depth = 0): ProviderResult | undefined {
  if (depth > 6 || !value || typeof value !== "object") return undefined;
  const object = value as Json;
  const candidate = String(object.key ?? object.key_name ?? object.keyName ?? object.detected_key ?? object.detectedKey ?? "");
  const mode = String(object.mode ?? object.scale ?? object.key_mode ?? object.keyMode ?? "").toLowerCase();
  const match = candidate.match(/^([A-G](?:#|b)?)(?:[ -](major|minor|maj|min))?$/i);
  if (match && ["major", "minor", "maj", "min"].includes(mode || match[2] || "")) {
    return { key: { tonic: match[1], mode: (mode || match[2]).startsWith("min") ? "Minor" : "Major", confidence: numberValue(object.confidence ?? object.key_confidence) } };
  }
  for (const child of Object.values(object)) {
    const result = discoverKey(child, depth + 1);
    if (result) return result;
  }
  return undefined;
}

function mapCandidate(value: unknown): AnalysisCandidate | undefined {
  if (typeof value === "string") {
    const match = value.match(/^([A-G](?:#|b)?)[ -]?(major|minor|maj|min)$/i);
    return match ? { tonic: match[1], mode: match[2].toLowerCase().startsWith("min") ? "Minor" : "Major" } : undefined;
  }
  if (!value || typeof value !== "object") return undefined;
  const candidate = value as Json;
  const nested = asObject(candidate.key);
  const tonic = String(candidate.tonic ?? candidate.root ?? candidate.note ?? nested?.tonic ?? nested?.root ?? nested?.note ?? "");
  const mode = String(candidate.mode ?? candidate.scale ?? nested?.mode ?? nested?.scale ?? "").toLowerCase();
  return tonic && ["major", "minor", "maj", "min"].includes(mode) ? { tonic, mode: mode.startsWith("maj") ? "Major" : "Minor", confidence: numberValue(candidate.confidence ?? nested?.confidence) } : undefined;
}

function numberValue(value: unknown): number | undefined {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function retryDelay(value: string | null): number | undefined {
  if (!value) return undefined;
  const seconds = /^\d+$/.test(value) ? Number(value) : (Date.parse(value) - Date.now()) / 1000;
  return Number.isFinite(seconds) ? Math.max(0, Math.ceil(seconds)) : undefined;
}

function providerError(status: number, body: Json, retryAfter: string | null): MagicChordsError {
  const message = String(body.message ?? asObject(body.error)?.message ?? body.error ?? `Magic Chords request failed (${status})`);
  if (status === 429) {
    return new MagicChordsError(
      status, "RATE_LIMITED", "The analysis provider is rate-limited.", retryDelay(retryAfter),
    );
  }
  if (status === 400 || status === 404 || status === 415) return new MagicChordsError(status, "UNSUPPORTED_SOURCE", message);
  return new MagicChordsError(status, "PROVIDER_UNAVAILABLE", message);
}

function asObject(value: unknown): Json | undefined {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Json : undefined;
}

function firstObject(...values: unknown[]): Json {
  return values.map(asObject).find(Boolean) ?? {};
}

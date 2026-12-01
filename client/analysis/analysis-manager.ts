import type { AnalysisResponse } from "@shared/api";

import {
  clearActiveAnalysis,
  readActiveAnalysis,
  storeActiveAnalysis,
  type StorageLike,
} from "@/lib/active-analysis-storage";
import type { ActiveAnalysis } from "@/lib/active-analysis";
import { supabase } from "@/lib/supabase";
import { fetchYouTubeTitle } from "@/lib/youtube-title";

type Listener = () => void;

export class AnalysisManager {
  private analysis: ActiveAnalysis | null = null;
  private controller: AbortController | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private resultSaved = false;
  private readonly listeners = new Set<Listener>();

  constructor(private readonly storage?: StorageLike) {}

  getSnapshot = () => this.analysis;

  hasUnsavedCompletedResult(): boolean {
    return this.analysis?.status === "complete" && !this.resultSaved;
  }

  markResultSaved(): void {
    this.resultSaved = true;
    this.emit();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  restore(
    currentUserId: string | null,
    now = Date.now(),
  ): ActiveAnalysis | null {
    if (this.analysis) return this.analysis;
    const saved = readActiveAnalysis(this.storage, now);
    if (saved.status !== "ready") return null;
    if (saved.value.ownerUserId && saved.value.ownerUserId !== currentUserId) {
      return null;
    }
    this.analysis = { ...saved.value, status: "processing" };
    this.emit();
    void this.poll(this.analysis);
    return this.analysis;
  }

  async start(
    url: string,
    ownerUserId: string | null,
  ): Promise<ActiveAnalysis> {
    this.stop();
    const fallbackStartedAt = Date.now();
    const response = await this.request<AnalysisResponse>("/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (response.status === "failed" || !response.analysisToken) {
      throw response.error ?? new Error("The analysis service is unavailable.");
    }
    const startedAt = response.startedAt ?? fallbackStartedAt;
    const analysis: ActiveAnalysis = {
      id: createId(),
      url,
      status: response.status === "complete" ? "complete" : "processing",
      analysisToken: response.analysisToken,
      startedAt,
      expiresAt: startedAt + 2 * 60 * 60 * 1000,
      ownerUserId,
      response,
    };
    this.analysis = analysis;
    this.resultSaved = false;
    if (analysis.status === "processing") {
      storeActiveAnalysis(analysisToStorage(analysis), this.storage);
      void this.poll(analysis);
    }
    this.emit();
    if (analysis.status === "complete") void this.loadTitle(analysis);
    return analysis;
  }

  stop(): void {
    if (!this.analysis && !this.controller && !this.timer) return;
    this.controller?.abort();
    if (this.timer) clearTimeout(this.timer);
    this.controller = null;
    this.timer = null;
    this.analysis = null;
    this.resultSaved = false;
    clearActiveAnalysis(this.storage);
    this.emit();
  }

  pause(): void {
    this.controller?.abort();
    if (this.timer) clearTimeout(this.timer);
    this.controller = null;
    this.timer = null;
    this.analysis = null;
    this.resultSaved = false;
    this.emit();
  }

  private async poll(analysis: ActiveAnalysis): Promise<void> {
    const started = analysis.startedAt;
    const wait =
      Math.floor((Date.now() - started) / 1000) < 20
        ? 2_000
        : Math.floor((Date.now() - started) / 1000) < 60
          ? 4_000
          : 8_000;
    this.timer = setTimeout(async () => {
      if (this.analysis?.id !== analysis.id) return;
      try {
        const response = await this.request<AnalysisResponse>(
          `/api/analyze/${encodeURIComponent(analysis.analysisToken)}`,
        );
        if (this.analysis?.id !== analysis.id) return;
        if (response.status === "processing") return void this.poll(analysis);
        this.analysis = { ...analysis, status: response.status, response };
        clearActiveAnalysis(this.storage);
        this.emit();
        if (response.status === "complete") void this.loadTitle(this.analysis);
      } catch (error) {
        if (this.analysis?.id !== analysis.id) return;
        this.analysis = {
          ...analysis,
          status: "failed",
          response: {
            status: "failed",
            analysisToken: analysis.analysisToken,
            error: {
              code: "PROVIDER_UNAVAILABLE",
              message: errorMessage(error),
            },
          },
        };
        clearActiveAnalysis(this.storage);
        this.emit();
      }
    }, wait);
  }

  private async loadTitle(analysis: ActiveAnalysis): Promise<void> {
    try {
      const title = await fetchYouTubeTitle(analysis.url);
      if (this.analysis?.id !== analysis.id) return;
      this.analysis = { ...this.analysis, title };
      if (this.analysis.status === "processing") {
        storeActiveAnalysis(analysisToStorage(this.analysis), this.storage);
      }
      this.emit();
    } catch {
      // A missing title is valid; the UI will use a neutral fallback.
    }
  }

  private async request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
    this.controller = new AbortController();
    const session = supabase
      ? await supabase.auth.getSession()
      : { data: { session: null } };
    const headers = new Headers(init?.headers);
    if (session.data.session?.access_token) {
      headers.set(
        "authorization",
        `Bearer ${session.data.session.access_token}`,
      );
    }
    const response = await fetch(input, {
      ...init,
      headers,
      signal: this.controller.signal,
    });
    return (await response.json()) as T;
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }
}

function analysisToStorage(analysis: ActiveAnalysis) {
  return {
    id: analysis.id,
    url: analysis.url,
    analysisToken: analysis.analysisToken,
    startedAt: analysis.startedAt,
    expiresAt: analysis.expiresAt,
    ownerUserId: analysis.ownerUserId,
    title: analysis.title,
  };
}

function createId(): string {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "The analysis service is unavailable.";
}

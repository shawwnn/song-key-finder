import { randomUUID } from "node:crypto";

import type { AnalysisProvider, ProviderJob, ProviderResult, ProviderStatusResult } from "./types";

type MockJob = {
  url: string;
  polls: number;
};

/** Test/development provider. It never makes network calls. */
export class MockAnalysisProvider implements AnalysisProvider {
  private readonly jobs = new Map<string, MockJob>();

  async submitUrl(url: string): Promise<ProviderJob> {
    const providerJobId = randomUUID();
    this.jobs.set(providerJobId, { url, polls: 0 });
    return { providerJobId };
  }

  async getStatus(providerJobId: string): Promise<ProviderStatusResult> {
    const job = this.jobs.get(providerJobId);
    if (!job) return { status: "failed", error: { code: "ANALYSIS_EXPIRED", message: "The analysis is no longer available." } };

    job.polls += 1;
    if (job.url.includes("mock-error")) {
      return { status: "failed", error: { code: "PROVIDER_UNAVAILABLE", message: "The mock provider is unavailable." } };
    }
    return { status: job.polls < 2 ? "processing" : "complete" };
  }

  async getResult(providerJobId: string): Promise<ProviderResult> {
    if (!this.jobs.has(providerJobId)) throw new Error("Unknown mock provider job");
    return { key: { tonic: "F", mode: "Minor", confidence: 0.78 } };
  }
}

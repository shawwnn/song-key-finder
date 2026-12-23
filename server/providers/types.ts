import type { AnalysisCandidate, AnalysisKey } from "@shared/api";

export type ProviderStatus = "processing" | "complete" | "failed";

export interface ProviderError {
  code: string;
  message: string;
  retryAfterSeconds?: number;
}

export interface ProviderJob {
  providerJobId: string;
}

export interface ProviderStatusResult {
  status: ProviderStatus;
  error?: ProviderError;
}

export interface ProviderResult {
  key: AnalysisKey;
  alternatives?: AnalysisCandidate[];
}

export interface AnalysisProvider {
  submitUrl(url: string): Promise<ProviderJob>;
  getStatus(providerJobId: string): Promise<ProviderStatusResult>;
  getResult(providerJobId: string): Promise<ProviderResult>;
}

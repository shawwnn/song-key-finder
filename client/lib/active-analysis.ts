import type { AnalysisResponse } from "@shared/api";

export type ActiveAnalysisStatus = "processing" | "complete" | "failed" | "stopped";

export interface ActiveAnalysis {
  id: string;
  url: string;
  status: ActiveAnalysisStatus;
  analysisToken: string;
  startedAt: number;
  expiresAt: number;
  ownerUserId: string | null;
  response?: AnalysisResponse;
}

export type ActiveAnalysisStorageRecord = Pick<
  ActiveAnalysis,
  "id" | "url" | "analysisToken" | "startedAt" | "expiresAt" | "ownerUserId"
>;

export function toActiveAnalysisStorageRecord(
  analysis: ActiveAnalysis,
): ActiveAnalysisStorageRecord {
  return {
    id: analysis.id,
    url: analysis.url,
    analysisToken: analysis.analysisToken,
    startedAt: analysis.startedAt,
    expiresAt: analysis.expiresAt,
    ownerUserId: analysis.ownerUserId,
  };
}

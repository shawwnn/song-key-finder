/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

export interface AnalyzeRequest {
  url: string;
}

export type AnalysisStatus = "processing" | "complete" | "failed";

export interface AnalysisKey {
  tonic: string;
  mode: "Major" | "Minor";
  confidence?: number;
}

export interface AnalysisCandidate extends AnalysisKey {}

export interface AnalysisResponse {
  status: AnalysisStatus;
  analysisToken: string;
  key?: AnalysisKey;
  alternatives?: AnalysisCandidate[];
  error?: {
    code: string;
    message: string;
  };
}

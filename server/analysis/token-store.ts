import { randomBytes } from "node:crypto";

const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;

type TokenRecord = { providerJobId: string; expiresAt: number };

export class AnalysisTokenStore {
  private readonly records = new Map<string, TokenRecord>();

  issue(providerJobId: string, now = Date.now()): string {
    const token = randomBytes(32).toString("base64url");
    this.records.set(token, { providerJobId, expiresAt: now + TOKEN_TTL_MS });
    return token;
  }

  resolve(token: string, now = Date.now()): string | null {
    const record = this.records.get(token);
    if (!record || record.expiresAt <= now) {
      this.records.delete(token);
      return null;
    }
    return record.providerJobId;
  }
}

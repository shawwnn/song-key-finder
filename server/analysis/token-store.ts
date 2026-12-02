import { randomBytes } from "node:crypto";

const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;

export type TokenRecord = {
  providerJobId: string;
  expiresAt: number;
  ownerUserId: string | null;
};

export class AnalysisTokenStore {
  private readonly records = new Map<string, TokenRecord>();
  private readonly activeUsers = new Set<string>();

  reserveUser(userId: string): boolean {
    if (this.activeUsers.has(userId)) return false;
    this.activeUsers.add(userId);
    return true;
  }

  releaseUser(userId: string): void {
    this.activeUsers.delete(userId);
  }

  issue(
    providerJobId: string,
    now = Date.now(),
    ownerUserId: string | null = null,
  ): string {
    const token = randomBytes(32).toString("base64url");
    this.records.set(token, {
      providerJobId,
      expiresAt: now + TOKEN_TTL_MS,
      ownerUserId,
    });
    return token;
  }

  resolve(token: string, now = Date.now()): string | null {
    const record = this.records.get(token);
    if (!record || record.expiresAt <= now) {
      if (record?.ownerUserId) this.releaseUser(record.ownerUserId);
      this.records.delete(token);
      return null;
    }
    return record.providerJobId;
  }

  get(token: string, now = Date.now()): TokenRecord | null {
    const record = this.records.get(token);
    if (!record || record.expiresAt <= now) {
      if (record?.ownerUserId) this.releaseUser(record.ownerUserId);
      this.records.delete(token);
      return null;
    }
    return record;
  }

  complete(token: string): void {
    const record = this.records.get(token);
    if (record?.ownerUserId) this.releaseUser(record.ownerUserId);
    this.records.delete(token);
  }

  cancel(token: string, now = Date.now()): boolean {
    const record = this.records.get(token);
    if (!record || record.expiresAt <= now) {
      if (record?.ownerUserId) this.releaseUser(record.ownerUserId);
      this.records.delete(token);
      return false;
    }
    this.complete(token);
    return true;
  }
}

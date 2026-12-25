const TOKEN_KEY = "song-key-finder:queue-guest:v1";
const DECLINED_KEY = "song-key-finder:queue-transfer-declined:v1";

export function readGuestToken(): string | undefined {
  try {
    return sessionStorage.getItem(TOKEN_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

export function storeGuestToken(token: string): void {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.removeItem(DECLINED_KEY);
  } catch { /* The current page can still use the token in memory. */ }
}

export function clearGuestToken(): void {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(DECLINED_KEY);
  } catch { /* Storage may be unavailable. */ }
}

export function transferDeclined(userId: string, decline = false): boolean {
  try {
    if (decline) sessionStorage.setItem(DECLINED_KEY, userId);
    return sessionStorage.getItem(DECLINED_KEY) === userId;
  } catch {
    return decline;
  }
}

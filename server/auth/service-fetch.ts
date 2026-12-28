// Bound upstream authentication calls even if the browser has already disconnected.
export const authServiceFetch: typeof fetch = (input, init) => {
  const timeout = AbortSignal.timeout(15_000);
  const existing = init?.signal ?? (input instanceof Request ? input.signal : null);
  const signal = existing ? AbortSignal.any([existing, timeout]) : timeout;
  return fetch(input, { ...init, signal });
};

export function isAuthServiceUnavailable(error: { name?: string; status?: number }): boolean {
  return error.name === "AuthRetryableFetchError" || error.status === 0 ||
    error.status === 408 || error.status === 429 || (error.status ?? 0) >= 500;
}

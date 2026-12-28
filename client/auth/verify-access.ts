import { apiUrl } from "@/lib/api-url";

type AccessResult = "allowed" | "denied" | "unauthorized" | "unavailable" | "unreachable";

const retryDelays = [800, 2000];

function waitForRetry(delay: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason);
      return;
    }
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, delay);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

// Render may briefly return a gateway page or a network error while waking up.
// Retry only transient failures. Access is granted only on an explicit API approval.
export async function verifyAccess(token: string, signal: AbortSignal): Promise<AccessResult> {
  let failure: AccessResult = "unreachable";
  for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
    if (signal.aborted) return failure;
    const controller = new AbortController();
    const abort = () => controller.abort();
    signal.addEventListener("abort", abort, { once: true });
    const timeout = window.setTimeout(abort, 25_000);
    try {
      const response = await fetch(apiUrl("/api/auth/access"), {
        headers: { authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: controller.signal,
      });
      let body: unknown;
      try {
        body = await response.json();
      } catch {
        throw new Error("Invalid access response");
      }
      const access = body && typeof body === "object" ? body as Record<string, unknown> : {};
      if (response.ok && access.allowed === true) return "allowed";
      if (response.status === 403 && access.code === "AUTH_FORBIDDEN") return "denied";
      if (response.status === 401) return "unauthorized";
      if (access.code === "AUTH_NOT_CONFIGURED") return "unavailable";
      failure = "unavailable";
      if (response.status && response.status < 500 && response.status !== 429) return failure;
    } catch {
      failure = "unreachable";
    } finally {
      window.clearTimeout(timeout);
      signal.removeEventListener("abort", abort);
    }
    if (signal.aborted || attempt === retryDelays.length) return failure;
    try {
      await waitForRetry(retryDelays[attempt], signal);
    } catch {
      return failure;
    }
  }
  return failure;
}

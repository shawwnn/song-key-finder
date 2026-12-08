const configuredRedirectOrigin = (
  import.meta.env.VITE_AUTH_REDIRECT_ORIGIN ?? ""
).trim();

function httpOrigin(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function buildAuthRedirectUrl(
  returnPath: string,
  currentOrigin: string,
  redirectOrigin = configuredRedirectOrigin,
): string {
  const currentHttpOrigin = httpOrigin(currentOrigin) ?? currentOrigin;
  const targetOrigin = httpOrigin(redirectOrigin) ?? currentHttpOrigin;
  let path = "/";

  try {
    const requestedUrl = new URL(returnPath, currentHttpOrigin);
    if (requestedUrl.origin === currentHttpOrigin) {
      path = `${requestedUrl.pathname}${requestedUrl.search}${requestedUrl.hash}`;
    }
  } catch {
    // Keep the safe root fallback for malformed or external return paths.
  }

  return new URL(path, `${targetOrigin}/`).toString();
}

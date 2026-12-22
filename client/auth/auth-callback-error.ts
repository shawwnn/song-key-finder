// OAuth providers can return errors in either the query string or URL fragment.
export function consumeAuthCallbackError(): string | null {
  const url = new URL(window.location.href);
  const fragment = new URLSearchParams(url.hash.slice(1));
  const hasError = (params: URLSearchParams) =>
    params.has("error") ||
    params.has("error_code") ||
    params.has("error_description");
  const queryError = hasError(url.searchParams);
  const fragmentError = hasError(fragment);
  if (!queryError && !fragmentError) return null;
  const denied = [url.searchParams.get("error"), fragment.get("error")].some(
    (value) => value === "access_denied",
  );
  const removeErrors = (params: URLSearchParams) => {
    for (const key of ["error", "error_code", "error_description"])
      params.delete(key);
  };
  if (queryError) removeErrors(url.searchParams);
  if (fragmentError) {
    removeErrors(fragment);
    url.hash = fragment.toString();
  }
  window.history.replaceState(
    window.history.state,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
  return denied
    ? "Google sign-in was cancelled or denied. Please try again."
    : "Google sign-in could not be completed. Please try again.";
}

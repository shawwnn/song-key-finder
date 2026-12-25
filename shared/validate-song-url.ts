export type SongUrlValidation =
  | { status: "empty" }
  | { status: "invalid" }
  | { status: "unsupported"; host: string }
  | { status: "valid"; videoId: string };

const VIDEO_ID_PATTERN = /^[\w-]{11}$/;
const HOSTNAME_PATTERN = /\.[a-z]{2,}$/i;
const SUBDOMAIN_PREFIX_PATTERN = /^(www|m|music)\./;

export function validateSongUrl(input: string): SongUrlValidation {
  const value = input.trim();
  if (!value) {
    return { status: "empty" };
  }

  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  let url: URL;
  try {
    url = new URL(withProtocol);
  } catch {
    return { status: "invalid" };
  }

  const host = url.hostname.toLowerCase();
  if (!HOSTNAME_PATTERN.test(host)) {
    return { status: "invalid" };
  }

  const normalizedHost = host.replace(SUBDOMAIN_PREFIX_PATTERN, "");

  if (normalizedHost === "youtu.be") {
    return toYouTubeResult(url.pathname.slice(1));
  }

  if (normalizedHost === "youtube.com") {
    if (url.pathname === "/watch") {
      return toYouTubeResult(url.searchParams.get("v") ?? "");
    }
    const shortsMatch = url.pathname.match(/^\/shorts\/([^/]+)$/);
    if (shortsMatch) {
      return toYouTubeResult(shortsMatch[1]);
    }
    return { status: "invalid" };
  }

  return { status: "unsupported", host };
}

function toYouTubeResult(videoId: string): SongUrlValidation {
  return VIDEO_ID_PATTERN.test(videoId)
    ? { status: "valid", videoId }
    : { status: "invalid" };
}
